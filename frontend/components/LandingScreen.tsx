import React from 'react';
import { Icon } from './Icon';

interface LandingScreenProps {
  onEnter: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onEnter }) => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center">
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
        <img 
          alt="Background" 
          className="w-full h-full object-cover opacity-20 scale-110 animate-pulse-slow" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAJAQr9BXRJYzgn1hpBQmg8pqtoErRFgBwSRP7zAGCPpjg84kO2_YeAqEIjgHpwiCpX9VkRWXhlVJL6XeiVLZtGEn0dSid8ckUjPx8a5d_w08-eSKxYYHRgvFLKWIp3Uz5q76zZMoxPyFTSRBW17ctLcMukYYubusSJVnnWclQLV7q8ywpNYkOoKER_ov85DlNzxLpP-7eg5mhUESfq7cq033RroMCEGd1UsKW3tSjztqwTX2aeIDfjou3KY7nVG_NJl4gH1ChoKic7"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background-dark/60 via-background-dark/90 to-background-dark"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-transparent via-background-dark/80 to-background-dark"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-md px-6 flex flex-col items-center justify-center h-full min-h-[600px]">
        <div className="mb-12 relative animate-float opacity-0 animate-fade-in">
          <div className="absolute inset-0 bg-primary/20 blur-[40px] rounded-full"></div>
          <Icon name="hourglass_empty" className="text-7xl text-slate-200 relative z-10 opacity-80" />
        </div>

        <div className="text-center mb-6 opacity-0 animate-[fadeIn_1s_ease-out_0.5s_forwards]">
          <h1 className="text-white tracking-wide text-4xl font-light leading-tight text-glow">
            你準備好遇見<br />過去的自己了嗎？
          </h1>
        </div>

        <div className="text-center mb-20 opacity-0 animate-[fadeIn_1s_ease-out_1s_forwards]">
          <p className="text-slate-400 text-sm font-medium tracking-[0.2em] uppercase">
            撰寫於 2020年10月12日
          </p>
        </div>

        <div className="w-full flex justify-center opacity-0 animate-[fadeIn_1s_ease-out_1.5s_forwards]">
          <button 
            onClick={onEnter}
            className="group relative flex min-w-[180px] w-full max-w-[280px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-14 px-6 bg-primary hover:bg-teal-600 text-white transition-all duration-500 shadow-[0_0_20px_rgba(94,141,131,0.2)] hover:shadow-[0_0_35px_rgba(94,141,131,0.4)] active:scale-95"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            <span className="flex items-center gap-3">
              <Icon name="drafts" className="text-xl transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 duration-300" filled />
              <span className="text-base font-semibold tracking-wide truncate">開啟信件</span>
            </span>
          </button>
        </div>
        <div className="h-20"></div>
      </div>
    </div>
  );
};