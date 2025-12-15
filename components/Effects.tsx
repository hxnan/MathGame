import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface EffectProps {
  type: 'success' | 'failure';
}

export const ParticleEffect: React.FC<EffectProps> = ({ type }) => {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string; size: number }[]>([]);

  useEffect(() => {
    const newParticles = [];
    const count = type === 'success' ? 50 : 20;
    const colors = type === 'success' 
      ? ['#FCD34D', '#F87171', '#60A5FA', '#34D399', '#A78BFA'] 
      : ['#57534E', '#1F2937', '#78716C'];

    for (let i = 0; i < count; i++) {
      newParticles.push({
        id: i,
        x: 0, // Start from center
        y: 0,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 15 + 5
      });
    }
    setParticles(newParticles);
  }, [type]);

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{
            x: (Math.random() - 0.5) * window.innerWidth * 0.8,
            y: (Math.random() - 0.5) * window.innerHeight * 0.8,
            opacity: 0,
            scale: 0,
            rotate: Math.random() * 360
          }}
          transition={{
            duration: 1 + Math.random(),
            ease: "easeOut"
          }}
          className="absolute rounded-full"
          style={{
            backgroundColor: p.color,
            width: p.size,
            height: p.size,
          }}
        />
      ))}
    </div>
  );
};