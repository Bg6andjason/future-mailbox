import React, { useEffect } from 'react';
import { Icon } from './Icon';

interface ToastProps {
  message: string;
  subMessage?: string;
  isVisible: boolean;
  onClose: () => void;
  icon?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const Toast: React.FC<ToastProps> = ({ message, subMessage, isVisible, onClose, icon = "notifications", action }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <div 
        className={`fixed top-4 left-4 right-4 md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-md z-[10000] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] transform ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0 pointer-events-none'}`}
    >
        <div className="bg-[#1c242f]/95 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 text-primary flex items-center justify-center shrink-0 border border-white/5">
                <Icon name={icon} className="text-xl" filled />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
                <h4 className="text-sm font-bold text-white leading-tight mb-1">{message}</h4>
                {subMessage && <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{subMessage}</p>}
            </div>
            {action ? (
                <button onClick={action.onClick} className="text-xs font-bold text-primary hover:text-white transition-colors mt-1 bg-white/5 px-3 py-1.5 rounded-lg">
                    {action.label}
                </button>
            ) : (
                <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1">
                    <Icon name="close" className="text-lg" />
                </button>
            )}
        </div>
    </div>
  );
};