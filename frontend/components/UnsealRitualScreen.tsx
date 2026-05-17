import React, { useState, useEffect } from 'react';
import { Letter } from '../types';
import { Icon } from './Icon';

interface UnsealRitualScreenProps {
  letter: Letter;
  onComplete: () => void;
  onCancel: () => void;
  onPostpone?: (newDate: string) => void;
}

export const UnsealRitualScreen: React.FC<UnsealRitualScreenProps> = ({ letter, onComplete, onCancel, onPostpone }) => {
  // Determine if this is a condition-based unlock (not a standard date string)
  // Standard format in this app is "YYYY年 M月 D日" or similar date string
  const isConditionType = letter.unlockDate && !/\d{4}年/.test(letter.unlockDate);

  const [phase, setPhase] = useState<'condition_check' | 'postpone' | 'idle' | 'charging' | 'opening' | 'finished'>(
    isConditionType ? 'condition_check' : 'idle'
  );
  
  const [progress, setProgress] = useState(0);

  // Handle long press / hold logic
  useEffect(() => {
    let interval: number;
    if (phase === 'charging') {
      interval = window.setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            setPhase('opening');
            return 100;
          }
          return prev + 2; // Speed of filling
        });
      }, 20);
    } else if (phase === 'idle') {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [phase]);

  // Handle auto-transition after opening animation
  useEffect(() => {
    if (phase === 'opening') {
      const timer = setTimeout(() => {
        setPhase('finished');
        setTimeout(onComplete, 800); // Wait for whiteout fade
      }, 1500); // Duration of explosion animation
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  const handleTouchStart = () => {
    if (phase === 'idle') setPhase('charging');
  };

  const handleTouchEnd = () => {
    if (phase === 'charging' && progress < 100) {
      setPhase('idle'); // Cancel if released too early
    }
  };
  
  const handlePostponeSelect = (days: number) => {
      if (onPostpone) {
          const d = new Date();
          d.setDate(d.getDate() + days);
          const dateStr = `${d.getFullYear()}年 ${d.getMonth() + 1}月 ${d.getDate()}日`;
          onPostpone(dateStr);
      }
  };

  // Determine Icon Name based on phase
  const iconName = (phase === 'opening' || phase === 'finished') ? 'lock_open' : 'lock';

  return (
    <div className="fixed inset-0 z-50 bg-background-dark flex flex-col items-center justify-center overflow-hidden touch-none select-none">
      
      {/* Background Ambience */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${phase === 'opening' ? 'opacity-0' : 'opacity-100'}`}>
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] animate-pulse-slow"></div>
      </div>

      {/* Cancel Button (Only visible in Idle or Condition Check) */}
      {(phase === 'idle' || phase === 'condition_check') && (
        <button 
          onClick={onCancel}
          className="absolute top-8 right-8 z-50 text-slate-400 hover:text-white transition-colors"
        >
          <Icon name="close" className="text-3xl" />
        </button>
      )}

      {/* STAGE 1: Condition Verification UI */}
      {phase === 'condition_check' && (
        <div className="relative z-20 px-6 w-full max-w-sm animate-fade-in-up">
            <div className="bg-card-dark/90 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl text-center">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 text-primary animate-pulse-slow">
                    <Icon name="psychology_alt" className="text-3xl" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">確認解鎖條件</h2>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    這封信件設定了自我實現的約定。<br/>請問您是否已達成以下目標？
                </p>

                <div className="bg-black/40 rounded-xl p-4 mb-8 border border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                    <p className="text-lg text-white font-serif font-medium leading-relaxed">
                        「{letter.unlockDate}」
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={() => setPhase('postpone')}
                        className="flex-1 py-3.5 rounded-xl border border-white/10 text-slate-400 font-medium hover:bg-white/5 transition-colors text-sm"
                    >
                        尚未達成
                    </button>
                    <button
                        onClick={() => setPhase('idle')}
                        className="flex-1 py-3.5 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/20 hover:bg-teal-600 transition-colors text-sm"
                    >
                        是，我做到了
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* STAGE 1.5: Postpone Options UI */}
      {phase === 'postpone' && (
        <div className="relative z-20 px-6 w-full max-w-sm animate-fade-in-up">
            <div className="bg-card-dark/90 backdrop-blur-xl border border-white/10 p-6 rounded-3xl shadow-2xl text-center">
                <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                    <Icon name="update" className="text-3xl" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">延後解鎖</h2>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    沒關係，每個人都有自己的步調。<br/>這封信將暫時保持封存，請選擇下次提醒的時間：
                </p>

                <div className="grid grid-cols-1 gap-3 mb-4">
                    <button
                        onClick={() => handlePostponeSelect(1)}
                        className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors text-sm border border-white/5"
                    >
                        明天提醒我
                    </button>
                    <button
                        onClick={() => handlePostponeSelect(7)}
                        className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors text-sm border border-white/5"
                    >
                        一週後
                    </button>
                    <button
                        onClick={() => handlePostponeSelect(30)}
                        className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors text-sm border border-white/5"
                    >
                        一個月後
                    </button>
                </div>

                <button
                    onClick={() => setPhase('condition_check')}
                    className="w-full py-3 text-slate-500 hover:text-slate-300 font-medium transition-colors text-sm"
                >
                    取消
                </button>
            </div>
        </div>
      )}

      {/* STAGE 2: Main Interactive Element (Hidden during Condition/Postpone Check) */}
      {phase !== 'condition_check' && phase !== 'postpone' && (
        <div 
            className="relative z-10 flex flex-col items-center justify-center animate-fade-in"
            onMouseDown={handleTouchStart}
            onMouseUp={handleTouchEnd}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onMouseLeave={handleTouchEnd}
        >
            {/* The Capsule / Lock */}
            <div className={`relative transition-transform duration-100 ease-out 
                ${phase === 'charging' ? 'scale-105 shake-animation' : 'scale-100'}
                ${phase === 'opening' ? 'scale-[3] opacity-0 duration-[1500ms]' : ''}
            `}>
                {/* Glow Ring */}
                <div 
                    className="absolute inset-0 rounded-full border-4 border-primary shadow-[0_0_30px_rgba(94,141,131,0.5)] transition-all duration-200"
                    style={{ 
                        opacity: 0.3 + (progress / 100) * 0.7,
                        transform: `scale(${1 + (progress / 100) * 0.2})`
                    }}
                ></div>

                {/* Inner Circle Content */}
                <div className="w-48 h-48 rounded-full bg-card-dark border border-white/10 flex items-center justify-center shadow-2xl relative overflow-hidden">
                    {/* Filling Effect */}
                    <div 
                        className="absolute bottom-0 left-0 right-0 bg-primary/30 transition-all duration-75 ease-linear"
                        style={{ height: `${progress}%` }}
                    ></div>
                    
                    <Icon 
                        name={iconName}
                        className={`text-6xl text-slate-200 relative z-10 transition-all duration-300 ${phase === 'charging' ? 'text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]' : ''}`} 
                    />
                </div>
            </div>

            {/* Text Prompt */}
            <div className={`mt-12 text-center transition-all duration-500 ${phase !== 'idle' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
                <h2 className="text-2xl font-bold text-white mb-2">解封儀式</h2>
                <p className="text-slate-400 text-sm tracking-wide">長按以解鎖時光膠囊</p>
            </div>
        </div>
      )}

      {/* Explosion / Whiteout Layer */}
      <div className={`absolute inset-0 bg-white pointer-events-none transition-opacity duration-[1500ms] ease-out mix-blend-screen ${phase === 'opening' ? 'opacity-100' : 'opacity-0'}`}></div>

      <style>{`
        @keyframes shake {
          0% { transform: translate(1px, 1px) rotate(0deg); }
          10% { transform: translate(-1px, -2px) rotate(-1deg); }
          20% { transform: translate(-3px, 0px) rotate(1deg); }
          30% { transform: translate(3px, 2px) rotate(0deg); }
          40% { transform: translate(1px, -1px) rotate(1deg); }
          50% { transform: translate(-1px, 2px) rotate(-1deg); }
          60% { transform: translate(-3px, 1px) rotate(0deg); }
          70% { transform: translate(3px, 1px) rotate(-1deg); }
          80% { transform: translate(-1px, -1px) rotate(1deg); }
          90% { transform: translate(1px, 2px) rotate(0deg); }
          100% { transform: translate(1px, -2px) rotate(-1deg); }
        }
        .shake-animation {
          animation: shake 0.5s infinite;
        }
      `}</style>
    </div>
  );
};