import React from 'react';
import { Delete } from 'lucide-react';

interface KeypadProps {
  onPress: (digit: string) => void;
  onDelete: () => void;
  onSubmit: () => void;
  disabled: boolean;
}

export const Keypad: React.FC<KeypadProps> = ({ onPress, onDelete, onSubmit, disabled }) => {
  const buttons = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

  return (
    <div 
      className="keypad-grid" 
      style={{ opacity: disabled ? 0.5 : 1, pointerEvents: disabled ? 'none' : 'auto' }}
    >
      {buttons.map((btn) => (
        <button
          key={btn}
          onClick={() => onPress(btn)}
          className="key-btn"
          style={btn === '0' ? { gridColumnStart: 2 } : {}}
        >
          {btn}
        </button>
      ))}
      
      <button
        onClick={onDelete}
        className="key-btn delete"
        style={{ gridColumnStart: 1, gridRowStart: 4 }}
        aria-label="Delete"
      >
        <Delete size={24} />
      </button>

      <button
        onClick={onSubmit}
        className="key-btn go"
        style={{ gridColumnStart: 3, gridRowStart: 4 }}
        aria-label="Go"
      >
        确定
      </button>
    </div>
  );
};