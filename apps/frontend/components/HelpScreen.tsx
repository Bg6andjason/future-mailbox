import React, { useState } from 'react';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface HelpScreenProps {
  onBack: () => void;
  onResetTutorials: () => void;
}

export const HelpScreen: React.FC<HelpScreenProps> = ({ onBack, onResetTutorials }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "信件真的不能提前打開嗎？",
      answer: "是的，這是 FutureMail 的核心精神。我們相信時間的沉澱能賦予文字更深層的意義。一旦設定了鎖定日期或條件，在該時刻到來之前，您只能看到信件的封面與預覽。"
    },
    {
      question: "如果我刪除了信件，還能找回嗎？",
      answer: "刪除的信件將會從您的收件匣與封存列表中移除。目前我們尚未提供垃圾桶功能，因此刪除操作是永久且不可復原的，請謹慎操作。"
    },
    {
      question: "什麼是「條件解鎖」？",
      answer: "有時候我們不知道確切的日期，但知道某個時刻會到來。例如「當我結婚時」或「當我感到迷惘時」。選擇條件解鎖後，信件會保持鎖定，直到您認為條件已達成，手動將其解鎖。"
    },
    {
      question: "我的信件是私密的嗎？",
      answer: "絕對私密。您的信件內容經過加密存儲，除非您主動分享或設定為公開（未來功能），否則只有您自己能看到內容。"
    },
    {
      question: "如何編輯已鎖定的信件？",
      answer: "一旦信件被「封存鎖定」，內容便無法再修改，這就像是將信投入郵筒一樣。不過，您可以隨時更改信件的封面圖片或將其刪除。"
    }
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <SwipeBackPage onBack={onBack}>
        <div className="min-h-screen bg-background-dark text-white font-display flex flex-col items-center">
            {/* Header */}
            <header className="sticky top-0 z-30 w-full bg-background-dark/95 backdrop-blur-xl border-b border-subtle-dark/50">
                <div className="max-w-3xl mx-auto px-5 md:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button 
                            id="ob-back-btn"
                            onClick={onBack}
                            className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200"
                        >
                            <Icon name="arrow_back" className="text-lg" />
                            <span className="text-sm font-medium">返回</span>
                        </button>
                        <div className="md:hidden w-8"></div>
                        <h1 className="text-xl font-bold tracking-wide">使用說明</h1>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-3xl px-5 md:px-8 py-8 pb-32">
                
                {/* Quick Guide */}
                <section className="mb-10 animate-fade-in-up">
                    <h2 className="text-sm font-bold text-primary uppercase tracking-widest mb-4 ml-1">如何使用</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-card-dark p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                <Icon name="edit_note" className="text-2xl" />
                            </div>
                            <h3 className="font-bold text-white">1. 撰寫信件</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">寫下當下的心情、對未來的期許，或是想對自己說的話。</p>
                        </div>
                        <div className="bg-card-dark p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                <Icon name="lock_clock" className="text-2xl" />
                            </div>
                            <h3 className="font-bold text-white">2. 設定鎖定</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">選擇一個未來的日期，或是設定一個人生里程碑作為解鎖條件。</p>
                        </div>
                        <div className="bg-card-dark p-5 rounded-2xl border border-white/5 flex flex-col items-center text-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                <Icon name="mark_email_read" className="text-2xl" />
                            </div>
                            <h3 className="font-bold text-white">3. 等待開啟</h3>
                            <p className="text-xs text-slate-400 leading-relaxed">時間到了，信件將自動解鎖。您將收到通知，重溫當初的感動。</p>
                        </div>
                    </div>
                </section>

                {/* FAQ Accordion */}
                <section className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">常見問題</h2>
                    <div className="space-y-3">
                        {faqs.map((faq, index) => (
                            <div 
                                key={index}
                                className={`bg-card-dark rounded-xl border transition-all duration-300 overflow-hidden ${openIndex === index ? 'border-primary/30 shadow-lg shadow-primary/5' : 'border-white/5 hover:border-white/10'}`}
                            >
                                <button 
                                    onClick={() => toggleAccordion(index)}
                                    className="w-full flex items-center justify-between p-5 text-left focus:outline-none"
                                >
                                    <span className={`font-medium text-sm md:text-base ${openIndex === index ? 'text-white' : 'text-slate-300'}`}>
                                        {faq.question}
                                    </span>
                                    <Icon 
                                        name="expand_more" 
                                        className={`text-slate-500 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-primary' : ''}`} 
                                    />
                                </button>
                                <div 
                                    className={`grid transition-all duration-300 ease-in-out ${openIndex === index ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0'}`}
                                >
                                    <div className="overflow-hidden px-5">
                                        <p className="text-sm text-slate-400 leading-relaxed pt-2 border-t border-white/5">
                                            {faq.answer}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Contact Support */}
                <div className="mt-12 p-6 rounded-2xl bg-gradient-to-br from-subtle-dark to-card-dark border border-white/5 text-center animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                    <p className="text-slate-300 text-sm mb-4">找不到您要的答案嗎？</p>
                    <div className="flex flex-col gap-3">
                        <button className="px-6 py-2 bg-white text-black hover:bg-slate-200 font-bold rounded-full text-sm transition-colors shadow-lg shadow-white/10">
                            聯絡客服支援
                        </button>
                        <button 
                            onClick={onResetTutorials}
                            className="px-6 py-2 bg-transparent text-slate-400 hover:text-white font-medium rounded-full text-xs transition-colors border border-white/10 hover:bg-white/5"
                        >
                            重置導覽教學
                        </button>
                    </div>
                </div>

            </main>
        </div>
    </SwipeBackPage>
  );
};