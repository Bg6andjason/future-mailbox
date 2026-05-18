import React, { useState } from 'react';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface PrivacySettingsScreenProps {
  onBack: () => void;
}

export const PrivacySettingsScreen: React.FC<PrivacySettingsScreenProps> = ({ onBack }) => {
  // Privacy States
  const [searchable, setSearchable] = useState(false);
  const [defaultPrivate, setDefaultPrivate] = useState(true);
  
  // Security States
  const [twoFactor, setTwoFactor] = useState(false);

  // Mock Session Data
  const [sessions, setSessions] = useState([
      { id: '1', device: 'iPhone 14 Pro', location: '台北市, 台灣', active: true, time: '現在' },
      { id: '2', device: 'MacBook Pro', location: '台北市, 台灣', active: false, time: '2 小時前' },
  ]);

  const handleRevokeSession = (id: string) => {
      setSessions(prev => prev.filter(s => s.id !== id));
  };

  // Toggle Component (Reused)
  const Toggle = ({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) => (
    <button
        onClick={() => onChange(!checked)}
        className={`w-12 h-7 rounded-full transition-colors duration-300 ease-in-out relative focus:outline-none focus:ring-2 focus:ring-primary/50 ${checked ? 'bg-primary' : 'bg-subtle-dark border border-white/10'}`}
    >
        <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
  );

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
                        <h1 className="text-xl font-bold tracking-wide">隱私與安全</h1>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-3xl px-5 md:px-8 py-8 pb-32 flex flex-col gap-8">
                
                {/* Privacy Section */}
                <section className="animate-fade-in-up">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">隱私權</h2>
                    <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden shadow-sm divide-y divide-white/5">
                        <div className="p-5 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-subtle-dark flex items-center justify-center shrink-0 text-slate-400">
                                <Icon name="person_search" className="text-[20px]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-base font-medium text-white">允許透過 Email 搜尋我</h3>
                                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                    其他使用者可以透過您的電子郵件地址找到您，並寄送未來的信件給您。
                                </p>
                            </div>
                            <Toggle checked={searchable} onChange={setSearchable} />
                        </div>

                        <div className="p-5 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-subtle-dark flex items-center justify-center shrink-0 text-slate-400">
                                <Icon name="visibility_off" className="text-[20px]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-base font-medium text-white">預設為私人信件</h3>
                                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                    新撰寫的信件預設不會產生分享連結，除非您手動開啟分享功能。
                                </p>
                            </div>
                            <Toggle checked={defaultPrivate} onChange={setDefaultPrivate} />
                        </div>
                        
                        <button className="w-full p-5 flex items-center gap-4 hover:bg-white/5 transition-colors text-left group">
                            <div className="w-10 h-10 rounded-full bg-subtle-dark flex items-center justify-center shrink-0 text-slate-400 group-hover:text-white transition-colors">
                                <Icon name="download" className="text-[20px]" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-base font-medium text-slate-200 group-hover:text-white transition-colors">下載我的資料</h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    請求下載包含您所有信件內容與帳號紀錄的副本 (HTML 格式)。
                                </p>
                            </div>
                            <Icon name="chevron_right" className="text-slate-600 group-hover:text-slate-400" />
                        </button>
                    </div>
                </section>

                {/* Security Section */}
                <section className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">帳戶安全</h2>
                    <div className="bg-card-dark rounded-2xl border border-white/5 overflow-hidden shadow-sm mb-6">
                        <div className="p-5 flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${twoFactor ? 'bg-primary/10 text-primary' : 'bg-subtle-dark text-slate-400'}`}>
                                <Icon name="verified_user" className="text-[20px]" filled={twoFactor} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-base font-medium text-white">雙重驗證 (2FA)</h3>
                                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                    登入時需輸入傳送至您電子信箱的一次性驗證碼，提升帳號安全性。
                                </p>
                            </div>
                            <Toggle checked={twoFactor} onChange={setTwoFactor} />
                        </div>
                    </div>

                    <div className="bg-card-dark rounded-2xl border border-white/5 p-6 shadow-sm">
                        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                            <Icon name="devices" className="text-base text-slate-400" />
                            已登入的裝置
                        </h3>
                        
                        <div className="space-y-4">
                            {sessions.map((session) => (
                                <div key={session.id} className="flex items-center justify-between py-1">
                                    <div className="flex items-center gap-3">
                                        <Icon name={session.device.includes('iPhone') ? 'phone_iphone' : 'laptop_mac'} className="text-2xl text-slate-500" />
                                        <div>
                                            <p className="text-sm font-medium text-slate-200">
                                                {session.device} 
                                                {session.active && <span className="ml-2 text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded font-bold">目前裝置</span>}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {session.location} • {session.time}
                                            </p>
                                        </div>
                                    </div>
                                    {!session.active && (
                                        <button 
                                            onClick={() => handleRevokeSession(session.id)}
                                            className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-1.5 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                                        >
                                            登出
                                        </button>
                                    )}
                                </div>
                            ))}
                            {sessions.length === 0 && (
                                <p className="text-sm text-slate-500 italic">無其他登入裝置。</p>
                            )}
                        </div>
                    </div>
                </section>
            </main>
        </div>
    </SwipeBackPage>
  );
};