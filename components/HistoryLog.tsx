import React, { useRef, useEffect } from 'react';
import { HistoryItem } from '../types';
import { Check } from 'lucide-react';

interface HistoryLogProps {
  history: HistoryItem[];
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ history }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll to top when new item adds (since we display newest first, this might not be needed, but let's keep it clean)
  // Actually, we usually want newest at top for game logs.
  
  return (
    <div 
      ref={containerRef}
      className="history-log"
      style={{
        flex: 1,
        width: '100%',
        overflowY: 'auto',
        padding: '0 1rem',
        marginTop: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        // Scrollbar styling for webkit
        scrollbarWidth: 'thin',
      }}
    >
      {history.length === 0 && (
        <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: '1rem', fontStyle: 'italic' }}>
          做对的题目会显示在这里哦
        </div>
      )}
      
      {history.map((item) => (
        <div 
          key={item.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(255, 255, 255, 0.6)',
            padding: '0.5rem 1rem',
            borderRadius: '12px',
            animation: 'slideIn 0.3s ease-out'
          }}
        >
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#4b5563', fontFamily: 'monospace' }}>
            {item.expression} = {item.result}
          </span>
          <div style={{ 
            background: '#dcfce7', 
            borderRadius: '50%', 
            padding: '4px',
            display: 'flex'
          }}>
            <Check size={16} color="#22c55e" strokeWidth={3} />
          </div>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};