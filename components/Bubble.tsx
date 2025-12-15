import React from 'react';
import { motion, Variants } from 'framer-motion';
import { GameStatus } from '../types';

interface BubbleProps {
  value: number | string;
  color: string;
  status: GameStatus;
  index: number;
}

export const Bubble: React.FC<BubbleProps> = ({ value, color, status, index }) => {
  const isDesktop = window.innerWidth >= 768;
  const bubbleSize = isDesktop ? 120 : 80; // Slightly smaller to fit multiple

  const variants: Variants = {
    playing: {
      scale: [1, 1.05, 1],
      y: [0, -10, 0],
      opacity: 1,
      transition: {
        y: { repeat: Infinity, duration: 3, ease: "easeInOut", delay: index * 0.2 },
        scale: { repeat: Infinity, duration: 2, ease: "easeInOut", delay: index * 0.2 },
      }
    },
    merging: {
      x: 0, 
      scale: 0,
      opacity: 0,
      transition: { duration: 0.3 }
    },
    exploding: {
      scale: [1, 1.2, 0],
      opacity: [1, 0.8, 0],
      transition: { duration: 0.4 }
    },
  };

  const currentVariant = status === GameStatus.MERGING 
    ? 'merging' 
    : status === GameStatus.EXPLODING 
    ? 'exploding' 
    : 'playing';

  return (
    <motion.div
      variants={variants}
      animate={currentVariant}
      initial={{ scale: 0, opacity: 0 }}
      className="bubble-base"
      style={{ 
        backgroundColor: color,
        width: bubbleSize,
        height: bubbleSize,
        position: 'relative', // Relative to flex container
        margin: '0 4px',
        flexShrink: 0,
      }}
    >
      <div className="bubble-shine"></div>
      <span className="bubble-text" style={{ fontSize: isDesktop ? '3.5rem' : '2.5rem' }}>
        {value}
      </span>
    </motion.div>
  );
};

export const OperatorSymbol: React.FC<{ value: string; status: GameStatus }> = ({ value, status }) => {
  const isDesktop = window.innerWidth >= 768;
  return (
    <motion.div
      animate={{ opacity: status === GameStatus.MERGING ? 0 : 1 }}
      style={{ 
        fontSize: isDesktop ? '5rem' : '3.5rem', // Made significantly larger
        fontWeight: '900', 
        color: 'white', // Pure white for better contrast
        margin: '0 8px',
        textShadow: '0 4px 8px rgba(0,0,0,0.3)', // Stronger shadow for pop
        filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.4))'
      }}
    >
      {value}
    </motion.div>
  );
};

export const ResultBubble: React.FC<{ value: number }> = ({ value }) => {
  const isDesktop = window.innerWidth >= 768;
  const bubbleSize = isDesktop ? 220 : 160;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1.2, opacity: 1, y: -20 }}
      exit={{ scale: 2, opacity: 0 }}
      transition={{ duration: 0.5, type: "spring" }}
      className="bubble-base"
      style={{
        background: 'linear-gradient(135deg, #FCD34D 0%, #FB923C 100%)',
        width: bubbleSize,
        height: bubbleSize,
        zIndex: 20,
        border: '6px solid white',
        position: 'absolute' // Center overlay
      }}
    >
      <div className="bubble-shine"></div>
      <span className="bubble-text" style={{ fontSize: isDesktop ? '6rem' : '4.5rem' }}>
        {value}
      </span>
    </motion.div>
  );
};