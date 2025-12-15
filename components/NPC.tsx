import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { GameStatus } from '../types';

interface NPCProps {
  status: GameStatus;
}

export const NPC: React.FC<NPCProps> = ({ status }) => {
  const [isBlinking, setIsBlinking] = useState(false);

  // Random blink logic for idle state
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 200);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Define animations based on game status
  const variants: Variants = {
    idle: {
      y: [0, 5, 0],
      transition: { repeat: Infinity, duration: 2, ease: "easeInOut" }
    },
    success: {
      y: [0, -30, 0, -15, 0],
      scale: [1, 1.1, 1],
      transition: { duration: 0.8, ease: "easeOut" }
    },
    failure: {
      x: [-5, 5, -5, 5, 0],
      rotate: [0, -5, 5, -5, 0],
      y: [0, 10, 0],
      transition: { duration: 0.6 }
    }
  };

  const getVariant = () => {
    if (status === GameStatus.MERGING) return 'success';
    if (status === GameStatus.EXPLODING) return 'failure';
    return 'idle';
  };

  return (
    <motion.div
      variants={variants}
      animate={getVariant()}
      className="npc-container"
      style={{
        position: 'absolute',
        bottom: '20px',
        left: '20px',
        width: '180px', // Increased from 120px
        height: '180px', // Increased from 120px
        zIndex: 10,
        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))'
      }}
    >
      {/* Cat SVG */}
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        {/* Ears */}
        <path d="M20 30 L20 5 L45 25" fill="#fce7f3" stroke="#e5e7eb" strokeWidth="2" />
        <path d="M80 30 L80 5 L55 25" fill="#fce7f3" stroke="#e5e7eb" strokeWidth="2" />
        
        {/* Head Base */}
        <circle cx="50" cy="50" r="35" fill="white" stroke="#e5e7eb" strokeWidth="2" />

        {/* Face Content based on status */}
        <AnimatePresence mode="wait">
          {status === GameStatus.MERGING ? (
            // Happy Face
            <g key="happy">
              {/* Closed Happy Eyes */}
              <path d="M30 45 Q35 40 40 45" fill="none" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
              <path d="M60 45 Q65 40 70 45" fill="none" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
              {/* Big Smile with open mouth */}
              <path d="M40 55 Q50 65 60 55" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
              <path d="M40 55 Q50 70 60 55" fill="#fca5a5" stroke="none" />
              {/* Cheeks */}
              <circle cx="25" cy="55" r="5" fill="#fca5a5" opacity="0.6" />
              <circle cx="75" cy="55" r="5" fill="#fca5a5" opacity="0.6" />
            </g>
          ) : status === GameStatus.EXPLODING ? (
            // Sad Face
            <g key="sad">
              {/* Sad Eyes (Crosses or crying) */}
              <path d="M30 40 L40 50 M40 40 L30 50" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
              <path d="M60 40 L70 50 M70 40 L60 50" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
              {/* Sad Mouth */}
              <path d="M40 65 Q50 60 60 65" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
              {/* Tear */}
              <circle cx="28" cy="55" r="3" fill="#60a5fa" />
            </g>
          ) : (
            // Idle Face
            <g key="idle">
              {/* Eyes (Blinking logic handled by masking or simple scale) */}
              {isBlinking ? (
                 <>
                   <line x1="28" y1="45" x2="42" y2="45" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
                   <line x1="58" y1="45" x2="72" y2="45" stroke="#374151" strokeWidth="3" strokeLinecap="round" />
                 </>
              ) : (
                <>
                  <circle cx="35" cy="45" r="4" fill="#374151" />
                  <circle cx="65" cy="45" r="4" fill="#374151" />
                </>
              )}
              {/* Tiny Nose */}
              <circle cx="50" cy="52" r="2" fill="#f472b6" />
              {/* Mouth */}
              <path d="M45 58 Q50 60 55 58" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
              {/* Whiskers */}
              <line x1="20" y1="55" x2="10" y2="52" stroke="#e5e7eb" strokeWidth="1" />
              <line x1="20" y1="58" x2="10" y2="60" stroke="#e5e7eb" strokeWidth="1" />
              <line x1="80" y1="55" x2="90" y2="52" stroke="#e5e7eb" strokeWidth="1" />
              <line x1="80" y1="58" x2="90" y2="60" stroke="#e5e7eb" strokeWidth="1" />
            </g>
          )}
        </AnimatePresence>
      </svg>
      
      {/* Speech Bubble (Optional, shows when speaking) */}
      <AnimatePresence>
        {(status === GameStatus.MERGING || status === GameStatus.EXPLODING) && (
            <motion.div
                initial={{ opacity: 0, scale: 0, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0 }}
                style={{
                    position: 'absolute',
                    top: '-20px',
                    right: '-40px',
                    background: 'white',
                    padding: '8px 12px',
                    borderRadius: '12px',
                    borderBottomLeftRadius: '0',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: status === GameStatus.MERGING ? '#4ade80' : '#f87171',
                    whiteSpace: 'nowrap'
                }}
            >
                {status === GameStatus.MERGING ? "太棒了!" : "哎呀!"}
            </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};