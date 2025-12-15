
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameStatus, GameSettings, ExpressionPart, HistoryItem } from './types';
import { COLORS, SUCCESS_MESSAGES, LEVEL_UP_MESSAGES } from './constants';
import { Bubble, ResultBubble, OperatorSymbol } from './components/Bubble';
import { Keypad } from './components/Keypad';
import { SettingsPanel } from './components/Settings';
import { ParticleEffect } from './components/Effects';
import { NPC } from './components/NPC';
import { GameHeader } from './components/GameHeader';
import { HistoryLog } from './components/HistoryLog';
import { playSound } from './utils/sound';
import { speak } from './utils/tts';
import { generateProblem } from './utils/mathGenerator';

const App: React.FC = () => {
  // Game State
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  
  // Math Data
  const [expressionParts, setExpressionParts] = useState<ExpressionPart[]>([]);
  const [targetResult, setTargetResult] = useState(0);

  // Player State
  const [userInput, setUserInput] = useState("");
  const [score, setScore] = useState(0); 
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [levelUpEffect, setLevelUpEffect] = useState(false);
  
  // Settings
  const [settings, setSettings] = useState<GameSettings>({
    maxNumber: 10,
    operators: ['+'],
    operandCount: 2,
    allowParentheses: false
  });
  
  // Theme
  const [theme, setTheme] = useState({ start: '#7dd3fc', end: '#e0f2fe' });

  // Calculate XP needed for next level
  const xpToNextLevel = level * 100;

  const startRound = useCallback(() => {
    const problem = generateProblem(settings);
    setExpressionParts(problem.parts);
    setTargetResult(problem.result);
    setUserInput("");
    setStatus(GameStatus.PLAYING);
    setFeedbackMsg("");
    playSound('pop');
    
    const themes = [
      { start: '#7dd3fc', end: '#bae6fd' }, // Blue
      { start: '#c4b5fd', end: '#ddd6fe' }, // Purple
      { start: '#6ee7b7', end: '#a7f3d0' }, // Green
      { start: '#f9a8d4', end: '#fbcfe8' }  // Pink
    ];
    setTheme(themes[Math.floor(Math.random() * themes.length)]);
  }, [settings]);

  useEffect(() => {
    startRound();
  }, []);

  const handleDigitPress = (digit: string) => {
    if (status !== GameStatus.PLAYING) return;
    playSound('click');
    const limit = 4; 
    if (userInput.length < limit) {
      setUserInput((prev) => prev + digit);
    }
  };

  const handleDelete = () => {
    if (status !== GameStatus.PLAYING) return;
    playSound('click');
    setUserInput((prev) => prev.slice(0, -1));
  };

  const executeCheck = useCallback((inputStr: string) => {
    if (status !== GameStatus.PLAYING) return;
    if (!inputStr) return;
    
    const userResult = parseInt(inputStr, 10);

    if (userResult === targetResult) {
      // --- SUCCESS LOGIC ---
      setStatus(GameStatus.MERGING);
      playSound('success');
      
      // Update History
      const expressionStr = expressionParts.map(p => p.value).join(' ');
      setHistory(prev => [
        { id: Date.now().toString(), expression: expressionStr, result: targetResult },
        ...prev
      ]);
      
      // Streak Calculation
      const newStreak = streak + 1;
      setStreak(newStreak);

      // Score & XP Calculation
      const xpGained = 20 + (newStreak * 5);
      const newXpTotal = xp + xpGained;
      
      setScore(s => s + xpGained);

      // Level Up Logic
      if (newXpTotal >= xpToNextLevel) {
        // Leveled Up!
        setLevelUpEffect(true); // Trigger balloon fly away
        
        setTimeout(() => {
            setLevel(l => l + 1);
            setXp(newXpTotal - xpToNextLevel);
            playSound('levelup');
            
            const lvlMsg = LEVEL_UP_MESSAGES[Math.floor(Math.random() * LEVEL_UP_MESSAGES.length)];
            setFeedbackMsg(lvlMsg);
            speak(lvlMsg);

            // Wait a bit before resetting effect to allow new balloon to appear nicely
            setTimeout(() => setLevelUpEffect(false), 1000);
        }, 1000); // Wait for fly away animation
      } else {
        setXp(newXpTotal);
        const msg = SUCCESS_MESSAGES[Math.floor(Math.random() * SUCCESS_MESSAGES.length)];
        setFeedbackMsg(`${msg} +${xpGained} 经验`);
        speak(msg);
      }
      
      const delay = newXpTotal >= xpToNextLevel ? 3500 : 2000;
      setTimeout(() => {
        startRound();
      }, delay);

    }
  }, [targetResult, status, startRound, xp, streak, level, xpToNextLevel, expressionParts]);

  useEffect(() => {
    if (status === GameStatus.PLAYING && userInput) {
        const userResult = parseInt(userInput, 10);
        if (userResult === targetResult) {
            executeCheck(userInput);
        }
    }
  }, [userInput, status, targetResult, executeCheck]);

  useEffect(() => {
    document.documentElement.style.setProperty('--bg-gradient-start', theme.start);
    document.documentElement.style.setProperty('--bg-gradient-end', theme.end);
  }, [theme]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== GameStatus.PLAYING) return;
      if (e.key >= '0' && e.key <= '9') {
        handleDigitPress(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === 'Enter') {
        handleManualSubmit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, userInput, targetResult]);

  const handleManualSubmit = () => {
    if (status !== GameStatus.PLAYING) return;
    const val = parseInt(userInput, 10);
    if (val === targetResult) {
        executeCheck(userInput);
    } else {
        // --- FAILURE LOGIC ---
        setStatus(GameStatus.EXPLODING);
        playSound('failure');
        setStreak(0);
        
        const msg = `正确答案是 ${targetResult}!`;
        setFeedbackMsg(msg);
        speak(`哎呀! 答案是 ${targetResult}`); 
        
        setTimeout(startRound, 3000);
    }
  };

  const handleSettingsUpdate = (newSettings: GameSettings) => {
    setSettings(newSettings);
    setShowSettings(false);
    setTimeout(() => {
       const event = new CustomEvent('restart-game');
       window.dispatchEvent(event);
    }, 100);
  };
  
  useEffect(() => {
    const handleRestart = () => {
        setStreak(0);
        setHistory([]); // Clear history on full restart? Maybe keep it. Let's keep it for now.
        startRound();
    };
    window.addEventListener('restart-game', handleRestart);
    return () => window.removeEventListener('restart-game', handleRestart);
  }, [startRound]);

  useEffect(() => {
    startRound();
  }, [settings]); 

  return (
    <div className="app-container">
      
      {/* Refactored Header */}
      <GameHeader 
        level={level}
        xp={xp}
        xpToNextLevel={xpToNextLevel}
        streak={streak}
        score={score}
        onOpenSettings={() => setShowSettings(true)}
        onRefresh={startRound}
        isLevelingUp={levelUpEffect}
      />

      {showSettings && (
        <SettingsPanel 
          settings={settings} 
          onUpdate={handleSettingsUpdate} 
          onClose={() => setShowSettings(false)} 
        />
      )}

      {/* Main Game Area */}
      <div className="game-area">
        
        <NPC status={status} />

        <AnimatePresence>
          {status !== GameStatus.PLAYING && feedbackMsg && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.5 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{ position: 'absolute', top: '10%', zIndex: 30, pointerEvents: 'none', textAlign: 'center', width: '100%' }}
            >
              <h1 className="feedback-text" style={{ 
                  color: status === GameStatus.MERGING ? '#22c55e' : '#ef4444',
                  fontSize: levelUpEffect ? '4.5rem' : '3.5rem'
              }}>
                {feedbackMsg}
              </h1>
            </motion.div>
          )}

          {levelUpEffect && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                    position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.7)', zIndex: 25,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
              >
                  {/* Just a simple flash effect overlay */}
              </motion.div>
          )}
        </AnimatePresence>

        {/* Bubbles Container */}
        <div style={{ 
            position: 'relative', 
            width: '100%', 
            padding: '0 1rem',
            height: '300px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            flexWrap: 'wrap', 
            alignContent: 'center'
        }}>
          
          <AnimatePresence mode="popLayout">
            {(status === GameStatus.PLAYING || status === GameStatus.EXPLODING || status === GameStatus.MERGING) && (
              <>
                {expressionParts.map((part, index) => {
                  if (part.type === 'number') {
                    const val = typeof part.value === 'number' ? part.value : 0;
                    return (
                       <Bubble 
                         key={part.id}
                         index={index}
                         value={part.value} 
                         color={COLORS[val % COLORS.length]} 
                         status={status}
                       />
                    );
                  } else {
                    return (
                        <OperatorSymbol 
                           key={part.id} 
                           value={part.value as string} 
                           status={status} 
                        />
                    );
                  }
                })}
              </>
            )}

            {status === GameStatus.MERGING && !levelUpEffect && (
               <ResultBubble value={targetResult} />
            )}
          </AnimatePresence>

          {status === GameStatus.EXPLODING && <ParticleEffect type="failure" />}
          {status === GameStatus.MERGING && <ParticleEffect type="success" />}
          {levelUpEffect && <ParticleEffect type="success" />}
        </div>
      </div>

      {/* Input Area (Sidebar) */}
      <div className="input-area">
        {/* Top section: Display and Keypad */}
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
            <div className="display-box">
            <span className="display-text">
                {userInput || "?"}
            </span>
            </div>

            <Keypad 
            onPress={handleDigitPress} 
            onDelete={handleDelete} 
            onSubmit={handleManualSubmit}
            disabled={status !== GameStatus.PLAYING}
            />
        </div>

        {/* Bottom section: History Log */}
        <div style={{ 
            flex: 1, 
            width: '100%', 
            overflow: 'hidden', 
            display: 'flex', 
            flexDirection: 'column',
            marginTop: '1rem',
            borderTop: '2px dashed rgba(255,255,255,0.4)'
        }}>
            <HistoryLog history={history} />
        </div>
      </div>

    </div>
  );
};

export default App;
