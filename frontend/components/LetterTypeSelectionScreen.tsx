import React from 'react';
import { LetterType } from '../types';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface LetterTypeSelectionScreenProps {
  onSelect: (type: LetterType) => void;
  onBack: () => void;
}

interface TypeOption {
  id: LetterType;
  title: string;
  description: string;
  conditionLabel: string;
  icon: string;
}

export const LetterTypeSelectionScreen: React.FC<LetterTypeSelectionScreenProps> = ({ onSelect, onBack }) => {
  const options: TypeOption[] = [
    {
      id: 'growth',
      title: '成長型',
      description: '設定一個目標期限與達成條件，督促未來的自己。',
      conditionLabel: '條件：日期 + 特定條件',
      icon: 'trending_up',
    },
    {
      id: 'life_event',
      title: '人生事件型',
      description: '當結婚、創業或達成重大里程碑時開啟。',
      conditionLabel: '條件：僅特定條件',
      icon: 'emoji_events',
    },
    {
      id: 'time_capsule',
      title: '時間膠囊型',
      description: '封存此刻的回憶，在未來的某一天準時重溫。',
      conditionLabel: '條件：僅日期',
      icon: 'hourglass_top',
    },
    {
      id: 'support',
      title: '支持型',
      description: '在特定日期或當你感到低潮需要鼓勵時開啟。',
      conditionLabel: '條件：日期 或 特定條件',
      icon: 'volunteer_activism',
    },
  ];

  return (
    <SwipeBackPage onBack={onBack}>
      <div className="min-h-screen bg-background-dark text-white font-display flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-background-dark/95 backdrop-blur-xl border-b border-subtle-dark/50">
          <div className="px-5 py-4 flex items-center gap-4">
            <button 
                onClick={onBack}
                className="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
            >
                <Icon name="arrow_back" className="text-xl" />
            </button>
            <h1 className="text-xl font-bold tracking-wide">選擇信件類型</h1>
          </div>
        </header>

        <main className="flex-1 px-5 py-6 overflow-y-auto pb-20">
          <p className="text-slate-400 text-sm mb-6 px-1">
            請問您想要撰寫哪種類型的時光膠囊？這將決定信件的解鎖方式。
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in-up">
            {options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => onSelect(option.id)}
                className="group relative flex flex-col items-start text-left p-5 rounded-2xl bg-card-dark border border-white/5 hover:border-primary/30 transition-all duration-300 hover:bg-subtle-dark active:scale-[0.98] shadow-lg overflow-hidden"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Hover Gradient Background */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 bg-primary"></div>

                <div className="flex justify-between w-full mb-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shadow-inner bg-white/5 border border-white/10 text-slate-300 group-hover:bg-primary group-hover:text-white group-hover:border-primary/50 transition-all duration-300">
                        <Icon name={option.icon} className="text-2xl" />
                    </div>
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity -mr-2 -mt-2">
                        <Icon name="arrow_forward" className="text-slate-400" />
                    </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors">
                    {option.title}
                </h3>
                
                <p className="text-sm text-slate-400 leading-relaxed mb-4 min-h-[40px]">
                    {option.description}
                </p>

                <div className="mt-auto pt-3 border-t border-white/5 w-full">
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5 group-hover:text-primary/80 transition-colors">
                        <Icon name="vpn_key" className="text-[14px]" />
                        {option.conditionLabel}
                    </span>
                </div>
              </button>
            ))}
          </div>
        </main>
      </div>
    </SwipeBackPage>
  );
};