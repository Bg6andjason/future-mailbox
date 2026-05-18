import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface NotificationSettingsScreenProps {
  onBack: () => void;
  onTestNotification: () => void;
}

// Define helper components outside to ensure stable identity and correct type inference

const Toggle = ({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) => (
  <button
      onClick={() => onChange(!checked)}
      className={`w-12 h-7 rounded-full transition-colors duration-300 ease-in-out relative focus:outline-none focus:ring-2 focus:ring-primary/50 ${checked ? 'bg-primary' : 'bg-subtle-dark border border-white/10'}`}
  >
      <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
  </button>
);

// Using PropsWithChildren for cleaner type definition and to make children optional in type check (though provided in usage)
const Section = ({ title, children }: React.PropsWithChildren<{ title: string }>) => (
  <section className="mb-8 animate-fade-in-up">
      <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">{title}</h2>
      <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden shadow-sm divide-y divide-white/5">
          {children}
      </div>
  </section>
);

const Row = ({ icon, title, desc, checked, onChange, extraAction }: { icon: string, title: string, desc: string, checked: boolean, onChange: (v: boolean) => void, extraAction?: React.ReactNode }) => (
  <div className="p-5 flex items-center gap-4 hover:bg-white/5 transition-colors">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${checked ? 'bg-primary/10 text-primary' : 'bg-subtle-dark text-slate-400'}`}>
          <Icon name={icon} className="text-[20px]" filled={checked} />
      </div>
      <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
              <h3 className={`text-base font-medium ${checked ? 'text-white' : 'text-slate-300'}`}>{title}</h3>
              {extraAction}
          </div>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
      </div>
      <Toggle checked={checked} onChange={onChange} />
  </div>
);

export const NotificationSettingsScreen: React.FC<NotificationSettingsScreenProps> = ({ onBack, onTestNotification }) => {
  // Load initial state from localStorage
  const [emailUnlock, setEmailUnlock] = useState(() => typeof window === 'undefined' || localStorage.getItem('fm_notify_email_unlock') !== 'false');
  const [emailDigest, setEmailDigest] = useState(() => typeof window !== 'undefined' && localStorage.getItem('fm_notify_email_digest') === 'true');
  const [emailNews, setEmailNews] = useState(() => typeof window === 'undefined' || localStorage.getItem('fm_notify_email_news') !== 'false');
  
  const [pushUnlock, setPushUnlock] = useState(() => typeof window === 'undefined' || localStorage.getItem('fm_notify_push_unlock') !== 'false');
  const [pushDaily, setPushDaily] = useState(() => typeof window !== 'undefined' && localStorage.getItem('fm_notify_push_daily') === 'true');
  const [pushActivity, setPushActivity] = useState(() => typeof window === 'undefined' || localStorage.getItem('fm_notify_push_activity') !== 'false');

  // Persist effects
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('fm_notify_email_unlock', emailUnlock.toString());
  }, [emailUnlock]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('fm_notify_email_digest', emailDigest.toString());
  }, [emailDigest]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('fm_notify_email_news', emailNews.toString());
  }, [emailNews]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('fm_notify_push_unlock', pushUnlock.toString());
  }, [pushUnlock]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('fm_notify_push_daily', pushDaily.toString());
  }, [pushDaily]);
  useEffect(() => {
    if (typeof window !== 'undefined') localStorage.setItem('fm_notify_push_activity', pushActivity.toString());
  }, [pushActivity]);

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
                        <h1 className="text-xl font-bold tracking-wide">通知設定</h1>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-3xl px-5 md:px-8 py-8 pb-32">
                
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-3 mb-8 animate-fade-in">
                    <Icon name="notifications_active" className="text-blue-400 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-bold text-blue-100 mb-1">不錯過任何時刻</h3>
                        <p className="text-xs text-blue-200/70 leading-relaxed">
                            我們建議開啟「解鎖通知」，這樣當您寫給未來的信件到達解鎖日期時，您能第一時間收到驚喜。
                        </p>
                    </div>
                </div>

                <Section title="電子郵件通知">
                    <Row 
                        icon="mark_email_unread" 
                        title="信件解鎖提醒" 
                        desc="當您的時光膠囊到達解鎖日期時發送郵件。"
                        checked={emailUnlock}
                        onChange={setEmailUnlock}
                    />
                    <Row 
                        icon="newspaper" 
                        title="每週回顧" 
                        desc="每週一寄送上週的寫作統計與回顧摘要。"
                        checked={emailDigest}
                        onChange={setEmailDigest}
                    />
                    <Row 
                        icon="campaign" 
                        title="產品快訊" 
                        desc="接收 FutureMail 的功能更新與活動消息。"
                        checked={emailNews}
                        onChange={setEmailNews}
                    />
                </Section>

                <Section title="手機推播通知">
                    <Row 
                        icon="lock_open" 
                        title="即時解鎖通知" 
                        desc="信件解鎖當下立即傳送推播通知。"
                        checked={pushUnlock}
                        onChange={setPushUnlock}
                        extraAction={
                            <button 
                                onClick={onTestNotification} 
                                className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded text-slate-300 transition-colors border border-white/5"
                            >
                                測試
                            </button>
                        }
                    />
                    <Row 
                        icon="tips_and_updates" 
                        title="每日靈感" 
                        desc="每天早上接收一句寫作靈感或反思問題。"
                        checked={pushDaily}
                        onChange={setPushDaily}
                    />
                    <Row 
                        icon="insights" 
                        title="活動紀錄" 
                        desc="當您的帳號有登入或其他安全性活動時通知。"
                        checked={pushActivity}
                        onChange={setPushActivity}
                    />
                </Section>

                <p className="text-center text-xs text-slate-600 mt-8">
                    若要完全關閉所有通知，請前往您裝置的系統設定中調整。
                </p>
            </main>
        </div>
    </SwipeBackPage>
  );
};
