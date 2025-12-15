import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';

interface GameHeaderProps {
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  score: number;
  onOpenSettings: () => void;
  onRefresh: () => void;
  isLevelingUp: boolean;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  level,
  xp,
  xpToNextLevel,
  streak,
  score,
  onOpenSettings,
  onRefresh,
  isLevelingUp
}) => {
  // Calculate scale based on XP (starts at 0.8, grows to 1.3)
  const progressRatio = Math.min(1, xp / xpToNextLevel);
  const balloonScale = 0.8 + (progressRatio * 0.5);

  return (
    <div className="header">
      {/* Level & Balloon Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flex: 1, maxWidth: '400px' }}>
        
        {/* Level Badge */}
        <div style={{ position: 'relative', zIndex: 10 }}>
          <div style={{
            background: '#fbbf24',
            border: '4px solid #fff',
            borderRadius: '50%',
            width: '60px',
            height: '60px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#92400e', textTransform: 'uppercase' }}>等级</span>
            <span style={{ fontSize: '24px', fontWeight: '900', color: '#78350f', lineHeight: 1 }}>{level}</span>
          </div>
        </div>

        {/* Balloon Progress */}
        <div style={{ position: 'relative', width: '80px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
           <AnimatePresence mode="wait">
             {!isLevelingUp ? (
               <motion.div
                 key="balloon-normal"
                 animate={{ 
                   scale: balloonScale,
                   y: [0, -5, 0], // Gentle float
                 }}
                 transition={{ 
                   scale: { type: "spring", stiffness: 300, damping: 20 },
                   y: { repeat: Infinity, duration: 3, ease: "easeInOut" }
                 }}
                 style={{
                   width: '60px',
                   height: '70px',
                   background: 'radial-gradient(circle at 30% 30%, #ff7eb3, #ff758c)',
                   borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
                   boxShadow: 'inset -5px -5px 10px rgba(0,0,0,0.1), 5px 10px 15px rgba(0,0,0,0.1)',
                   position: 'relative',
                   display: 'flex',
                   alignItems: 'center',
                   justifyContent: 'center'
                 }}
               >
                 {/* Shine */}
                 <div style={{ 
                   position: 'absolute', top: '10px', left: '12px', width: '15px', height: '8px', 
                   background: 'rgba(255,255,255,0.6)', borderRadius: '50%', transform: 'rotate(-45deg)' 
                 }}></div>
                 
                 {/* String */}
                 <div style={{ 
                   position: 'absolute', bottom: '-15px', left: '50%', width: '2px', height: '20px', 
                   background: '#888', transform: 'translateX(-50%)' 
                 }}></div>
                 
                 {/* XP Text inside balloon if big enough */}
                 {balloonScale > 0.9 && (
                    <span style={{ fontSize: '10px', fontWeight: 'bold', color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                      {Math.floor(progressRatio * 100)}%
                    </span>
                 )}
               </motion.div>
             ) : (
               <motion.div
                 key="balloon-flying"
                 initial={{ y: 0, scale: 1.3, opacity: 1 }}
                 animate={{ y: -300, opacity: 0 }}
                 transition={{ duration: 1.5, ease: "easeIn" }}
                 style={{
                   width: '60px',
                   height: '70px',
                   background: 'radial-gradient(circle at 30% 30%, #ff7eb3, #ff758c)',
                   borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
                   position: 'absolute',
                   bottom: 0
                 }}
               >
                 {/* Simplified string for flying animation */}
                 <div style={{ position: 'absolute', bottom: '-15px', left: '50%', width: '2px', height: '20px', background: '#888', transform: 'translateX(-50%)' }}></div>
               </motion.div>
             )}
           </AnimatePresence>
        </div>
      </div>

      {/* Center: Streak */}
      <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: '70px', pointerEvents: 'none' }}>
        <AnimatePresence>
          {streak > 1 && (
            <motion.div
              initial={{ scale: 0, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              key="streak-badge"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
                padding: '8px 16px',
                borderRadius: '999px',
                color: 'white',
                boxShadow: '0 4px 12px rgba(249, 115, 22, 0.4)',
                border: '3px solid white'
              }}
            >
              <Flame fill="white" size={24} />
              <span style={{ fontSize: '20px', fontWeight: '900', letterSpacing: '1px' }}>
                连击 x{streak}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Controls & Score */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
         <div style={{ 
           flexDirection: 'column', 
           alignItems: 'flex-end', 
           marginRight: '10px',
           display: window.innerWidth < 400 ? 'none' : 'flex' 
         }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' }}>总分</span>
            <span style={{ fontSize: '20px', fontWeight: '900', color: '#312e81' }}>{score}</span>
         </div>

         <div style={{ display: 'flex', gap: '8px' }}>
            <button 
              onClick={onOpenSettings}
              className="icon-btn"
              style={{ background: 'white', border: 'none', padding: '10px', borderRadius: '16px', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
            >
              <span style={{ fontSize: '20px' }}>⚙️</span>
            </button>
            <button 
              onClick={onRefresh}
              className="icon-btn"
              style={{ background: 'white', border: 'none', padding: '10px', borderRadius: '16px', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}
            >
              <span style={{ fontSize: '20px' }}>🔄</span>
            </button>
         </div>
      </div>
    </div>
  );
};