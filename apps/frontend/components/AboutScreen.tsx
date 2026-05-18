import React from 'react';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface AboutScreenProps {
  onBack: () => void;
}

export const AboutScreen: React.FC<AboutScreenProps> = ({ onBack }) => {
  const currentYear = new Date().getFullYear();

  return (
    <SwipeBackPage onBack={onBack}>
        <div className="min-h-screen bg-background-dark text-white font-display flex flex-col items-center">
            {/* Header */}
            <header className="sticky top-0 z-30 w-full bg-transparent">
                <div className="max-w-3xl mx-auto px-5 md:px-8 py-4">
                    <button 
                        id="ob-back-btn"
                        onClick={onBack}
                        className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-black/20 backdrop-blur-md border border-white/10 hover:bg-white/10 transition-colors text-slate-200 w-fit"
                    >
                        <Icon name="arrow_back" className="text-lg" />
                        <span className="text-sm font-medium">返回</span>
                    </button>
                    <div className="md:hidden w-8"></div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-2xl px-6 pb-20 flex flex-col items-center text-center -mt-10 justify-center">
                
                <div className="animate-fade-in-up">
                    <div className="w-24 h-24 bg-gradient-to-br from-primary to-teal-800 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(94,141,131,0.3)] ring-1 ring-white/20 rotate-3">
                        <Icon name="hourglass_empty" className="text-5xl text-white" />
                    </div>

                    <h1 className="text-3xl font-bold text-white tracking-tight mb-2">FutureMail</h1>
                    <p className="text-slate-500 font-medium tracking-widest text-xs uppercase mb-8">Version 1.2.0 (Beta)</p>

                    <div className="space-y-6 text-slate-300 leading-relaxed max-w-md mx-auto">
                        <p>
                            在這個即時通訊氾濫的時代，我們似乎遺忘了「等待」的美好。
                        </p>
                        <p>
                            FutureMail 的誕生，是為了提供一個讓你能與內心對話的空間。透過時間膠囊的概念，我們希望能幫助你記錄當下的感受、保存珍貴的回憶，並在未來的某個時刻，重新遇見過去的自己。
                        </p>
                        <p>
                            這不僅僅是一個應用程式，更是一段關於成長、反思與自我療癒的旅程。
                        </p>
                    </div>
                </div>

                <div className="mt-16 w-full space-y-3 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                    <button className="w-full py-4 bg-card-dark hover:bg-subtle-dark border border-white/5 rounded-xl flex items-center justify-between px-6 transition-colors group">
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">服務條款</span>
                        <Icon name="open_in_new" className="text-slate-500 text-sm" />
                    </button>
                    <button className="w-full py-4 bg-card-dark hover:bg-subtle-dark border border-white/5 rounded-xl flex items-center justify-between px-6 transition-colors group">
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">隱私權政策</span>
                        <Icon name="open_in_new" className="text-slate-500 text-sm" />
                    </button>
                    <button className="w-full py-4 bg-card-dark hover:bg-subtle-dark border border-white/5 rounded-xl flex items-center justify-between px-6 transition-colors group">
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">給予我們評分</span>
                        <Icon name="star_rate" className="text-slate-500 text-sm group-hover:text-yellow-400 transition-colors" />
                    </button>
                </div>

                <footer className="mt-16 text-xs text-slate-600">
                    <p>&copy; {currentYear} FutureMail Inc. All rights reserved.</p>
                    <p className="mt-1">Designed with <span className="text-red-900">♥</span> for the future you.</p>
                </footer>

            </main>
        </div>
    </SwipeBackPage>
  );
};