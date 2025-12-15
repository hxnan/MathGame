import React from 'react';
import ReactDOM from 'react-dom';
import { GameSettings, Operator } from '../types';
import { X } from 'lucide-react';

interface SettingsProps {
  settings: GameSettings;
  onUpdate: (newSettings: GameSettings) => void;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsProps> = ({ settings, onUpdate, onClose }) => {
  const toggleOperator = (op: Operator) => {
    const currentOps = settings.operators;
    let newOps: Operator[];
    
    if (currentOps.includes(op)) {
      if (currentOps.length === 1) return; // Prevent removing the last operator
      newOps = currentOps.filter(o => o !== op);
    } else {
      newOps = [...currentOps, op];
    }
    onUpdate({ ...settings, operators: newOps });
  };

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem',
  };

  const panelStyle: React.CSSProperties = {
    backgroundColor: 'white',
    borderRadius: '24px',
    padding: '24px',
    width: '100%',
    maxWidth: '400px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    border: '4px solid #e0e7ff',
    position: 'relative',
    animation: 'fadeIn 0.2s ease-out'
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '1.875rem',
    fontWeight: 'bold',
    color: '#312e81',
    margin: '0 0 1.5rem 0',
    textAlign: 'center',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '1.125rem',
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: '0.75rem',
  };

  const opBtnBaseStyle: React.CSSProperties = {
    width: '3.5rem',
    height: '3.5rem',
    borderRadius: '1rem',
    fontSize: '2rem',
    fontWeight: 'bold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
    border: 'none',
    cursor: 'pointer',
  };

  return ReactDOM.createPortal(
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            color: '#9ca3af',
            background: '#f3f4f6',
            borderRadius: '9999px',
            padding: '0.5rem',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={24} />
        </button>
        
        <h2 style={titleStyle}>游戏设置</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Operators */}
          <div>
            <label style={labelStyle}>运算类型</label>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {(['+', '-', '×', '÷'] as Operator[]).map(op => {
                const isActive = settings.operators.includes(op);
                return (
                  <button
                    key={op}
                    onClick={() => toggleOperator(op)}
                    style={{
                      ...opBtnBaseStyle,
                      backgroundColor: isActive ? '#6366f1' : '#f3f4f6',
                      color: isActive ? 'white' : '#9ca3af',
                      transform: isActive ? 'scale(1.05)' : 'scale(1)',
                      boxShadow: isActive ? '0 10px 15px -3px rgba(99, 102, 241, 0.4)' : 'none',
                    }}
                  >
                    {op}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Operand Count */}
          <div>
            <label style={labelStyle}>
               气泡数量: {settings.operandCount}
            </label>
             <input 
              type="range" 
              min="2" 
              max="6" 
              step="1" 
              value={settings.operandCount}
              onChange={(e) => onUpdate({ ...settings, operandCount: parseInt(e.target.value) })}
              style={{
                width: '100%',
                height: '1rem',
                backgroundColor: '#e0e7ff',
                borderRadius: '0.5rem',
                appearance: 'none',
                cursor: 'pointer',
                accentColor: '#6366f1'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem', fontWeight: 'bold' }}>
              <span>2 个</span>
              <span>6 个</span>
            </div>
          </div>

          {/* Parentheses Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={{...labelStyle, marginBottom: 0}}>允许括号 ( )</label>
            <button
              onClick={() => onUpdate({ ...settings, allowParentheses: !settings.allowParentheses })}
              style={{
                width: '3.5rem',
                height: '2rem',
                backgroundColor: settings.allowParentheses ? '#4ade80' : '#e5e7eb',
                borderRadius: '999px',
                position: 'relative',
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              <div style={{
                position: 'absolute',
                top: '2px',
                left: settings.allowParentheses ? 'calc(100% - 1.75rem)' : '2px',
                width: '1.75rem',
                height: '1.75rem',
                backgroundColor: 'white',
                borderRadius: '50%',
                transition: 'left 0.2s',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }} />
            </button>
          </div>

          {/* Max Number */}
          <div>
            <label style={labelStyle}>
              最大结果: {settings.maxNumber}
            </label>
            <input 
              type="range" 
              min="10" 
              max="100" 
              step="10" 
              value={settings.maxNumber}
              onChange={(e) => onUpdate({ ...settings, maxNumber: parseInt(e.target.value) })}
              style={{
                width: '100%',
                height: '1rem',
                backgroundColor: '#e0e7ff',
                borderRadius: '0.5rem',
                appearance: 'none',
                cursor: 'pointer',
                accentColor: '#6366f1'
              }}
            />
             <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#6b7280', marginTop: '0.5rem', fontWeight: 'bold' }}>
              <span>简单 (10)</span>
              <span>困难 (100)</span>
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          style={{
            width: '100%',
            marginTop: '2rem',
            backgroundColor: '#22c55e',
            color: 'white',
            fontWeight: 'bold',
            padding: '1rem',
            borderRadius: '0.75rem',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            border: 'none',
            fontSize: '1.25rem',
            cursor: 'pointer',
          }}
        >
          完成
        </button>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>,
    document.body
  );
};