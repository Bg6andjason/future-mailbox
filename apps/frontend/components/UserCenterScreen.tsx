import React, { useRef, useState } from 'react';
import { User, Screen } from '../types';
import { Icon } from './Icon';
import { PageLayout } from './PageLayout';
import { SwipeBackPage } from './SwipeBackPage';
import { AuthMode, AuthPayload } from '../lib/api';

interface UserCenterScreenProps {
  user: User | null;
  onAuthenticate: (mode: AuthMode, payload: AuthPayload) => Promise<void>;
  onLogout: () => void;
  onNavigate: (screen: Screen) => void;
  onUpdateUser?: (updates: Partial<User>) => void;
}

export const UserCenterScreen: React.FC<UserCenterScreenProps> = ({ user, onAuthenticate, onLogout, onNavigate, onUpdateUser }) => {
  // Login/Register Form State
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');

  // Profile State
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onUpdateUser) {
        const url = URL.createObjectURL(file);
        onUpdateUser({ avatarUrl: url });
    }
  };

  const handleAuthAction = async () => {
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedName = name.trim();

      setFormError('');

      if (!normalizedEmail || !password) {
          setFormError('請輸入電子信箱與密碼。');
          return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
          setFormError('請輸入有效的電子郵件地址');
          return;
      }

      if (isRegistering) {
          if (!normalizedName) {
              setFormError('請輸入顯示名稱。');
              return;
          }
          if (password.length < 8) {
              setFormError('密碼至少需要 8 個字元。');
              return;
          }
          if (password !== confirmPassword) {
              setFormError('兩次輸入的密碼不一致。');
              return;
          }
      }

      setIsLoading(true);

      try {
          await onAuthenticate(isRegistering ? 'register' : 'login', {
              name: isRegistering ? normalizedName : undefined,
              email: normalizedEmail,
              password,
          });
      } catch (error) {
          setFormError(error instanceof Error ? error.message : '認證失敗，請稍後再試。');
      } finally {
          setIsLoading(false);
      }
  };

  // -- Render Login / Register View --
  if (!user) {
    return (
      <SwipeBackPage onBack={() => onNavigate(Screen.Landing)}>
        <div className="relative min-h-screen flex flex-col bg-background-dark font-display items-center justify-center overflow-hidden">
            
            {/* Top-Left Back Button */}
            <div className="absolute top-6 left-4 z-20">
                <button 
                    id="ob-back-btn"
                    onClick={() => onNavigate(Screen.Landing)} 
                    className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200 backdrop-blur-sm"
                    title="回首頁"
                >
                    <Icon name="arrow_back" className="text-lg" />
                    <span className="text-sm font-medium">回首頁</span>
                </button>
            </div>

            {/* Background Elements */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 animate-pulse-slow"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl opacity-30"></div>
            </div>

            <div className="w-full max-w-sm px-6 animate-fade-in relative z-10">
                <div className="mb-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 mb-6 text-primary shadow-[0_0_30px_rgba(94,141,131,0.2)] ring-1 ring-white/10 backdrop-blur-xl">
                    <Icon name={isRegistering ? "person_add" : "lock_person"} className="text-4xl" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
                    {isRegistering ? "建立帳號" : "歡迎回來"}
                </h1>
                <p className="text-slate-400 text-sm">
                    {isRegistering ? "加入我們，開始封存你的時光" : "登入以存取您的時光膠囊"}
                </p>
                </div>

                <div className="space-y-4">
                {/* Name Field (Register Only) */}
                {isRegistering && (
                    <div className="space-y-2 animate-fade-in-up">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">顯示名稱</label>
                        <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">
                            <Icon name="badge" className="text-[20px]" />
                        </div>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required={isRegistering}
                            className="w-full bg-card-dark border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                            placeholder="您的稱呼"
                        />
                        </div>
                    </div>
                )}

                {/* Email Field */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">電子郵件</label>
                    <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">
                        <Icon name="mail" className="text-[20px]" />
                    </div>
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full bg-card-dark border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                        placeholder="name@example.com"
                    />
                    </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">密碼</label>
                    <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">
                        <Icon name="key" className="text-[20px]" />
                    </div>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={isRegistering ? 8 : 1}
                        className="w-full bg-card-dark border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                        placeholder="••••••••"
                    />
                    </div>
                </div>

                {/* Confirm Password Field (Register Only) */}
                {isRegistering && (
                    <div className="space-y-2 animate-fade-in-up">
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">確認密碼</label>
                        <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">
                            <Icon name="check_circle" className="text-[20px]" />
                        </div>
                        <input 
                            type="password" 
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required={isRegistering}
                            minLength={8}
                            className="w-full bg-card-dark border border-white/5 rounded-xl py-3.5 pl-12 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all"
                            placeholder="再次輸入密碼"
                        />
                        </div>
                    </div>
                )}
                </div>

                {/* Forgot Password (Login Only) */}
                {!isRegistering && (
                    <div className="flex justify-end mt-3 mb-6">
                    <button className="text-xs text-slate-500 hover:text-primary transition-colors font-medium">忘記密碼？</button>
                    </div>
                )}
                
                {/* Spacer for Register mode to balance layout */}
                {isRegistering && <div className="h-8"></div>}

                {formError && (
                    <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                        {formError}
                    </div>
                )}

                {/* Submit Button */}
                <button 
                onClick={handleAuthAction}
                disabled={isLoading}
                className="relative w-full bg-primary hover:bg-teal-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/20 transition-all active:scale-[0.98] mb-6 overflow-hidden group"
                >
                <div className="relative z-10 flex items-center justify-center gap-2">
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>處理中...</span>
                        </>
                    ) : (
                        <>
                            <span>{isRegistering ? "立即註冊" : "登入"}</span>
                            <Icon name={isRegistering ? "person_add" : "login"} className="text-lg group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </div>
                </button>

                {/* Social Login */}
                <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-white/10"></div>
                    <span className="flex-shrink mx-4 text-slate-500 text-xs font-medium">或是</span>
                    <div className="flex-grow border-t border-white/10"></div>
                </div>

                <div className="flex gap-4 mt-6 justify-center">
                <button className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 hover:shadow-lg hover:shadow-white/20 transition-all">
                    <span className="font-bold text-lg font-serif">G</span>
                </button>
                <button className="w-12 h-12 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:scale-110 hover:shadow-lg hover:shadow-blue-500/40 transition-all">
                    <span className="font-bold text-lg font-sans">f</span>
                </button>
                </div>

                {/* Toggle Mode */}
                <div className="mt-10 text-center">
                <p className="text-slate-400 text-sm">
                    {isRegistering ? "已經有帳號了？" : "還沒有帳號？"}{" "}
                    <button 
                        onClick={() => {
                            setIsRegistering(!isRegistering);
                            setFormError('');
                            // Clear sensitive fields
                            setPassword('');
                            setConfirmPassword('');
                        }} 
                        className="text-primary font-bold hover:text-teal-400 hover:underline transition-colors ml-1"
                    >
                        {isRegistering ? "登入" : "立即註冊"}
                    </button>
                </p>
                </div>
            </div>
        </div>
      </SwipeBackPage>
    );
  }

  // -- Render Profile View --
  return (
    <PageLayout activeScreen={Screen.UserCenter} onNavigate={onNavigate} user={user}>
        <div className="relative min-h-full flex flex-col pb-24 font-display">
        {/* Hidden File Input */}
        <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleAvatarChange}
            />

        {/* Header with Background */}
        <div className="relative h-64 w-full overflow-hidden rounded-b-[40px] md:rounded-b-none">
            <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-background-dark/90 to-background-dark z-0"></div>
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop')] bg-cover bg-center opacity-10 blur-sm"></div>
            
            <div className="relative z-10 flex flex-col items-center justify-end h-full pb-8 px-4">
                <div className="relative mb-4 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                    <img 
                    src={user.avatarUrl} 
                    alt={user.name} 
                    className="w-24 h-24 rounded-full border-4 border-background-dark shadow-2xl object-cover hover:scale-105 transition-transform"
                    />
                    <button 
                    className="absolute bottom-0 right-0 bg-subtle-dark text-white p-1.5 rounded-full border border-background-dark hover:bg-primary transition-colors"
                    >
                    <Icon name="edit" className="text-[14px]" />
                    </button>
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{user.name}</h2>
                <p className="text-slate-400 text-sm flex items-center gap-1">
                <Icon name="verified_user" className="text-[14px] text-primary" filled />
                {user.email}
                </p>
            </div>
        </div>

        <div className="px-5 md:px-12 max-w-4xl mx-auto w-full -mt-4 relative z-10">
            {/* Stats Cards */}
            <div className="bg-card-dark/80 backdrop-blur-md border border-white/5 rounded-2xl p-6 flex justify-between divide-x divide-white/5 shadow-lg mb-8">
                <div className="flex-1 flex flex-col items-center px-2">
                    <span className="text-3xl font-bold text-white">{user.stats.sent}</span>
                    <span className="text-xs text-slate-500 uppercase tracking-wider mt-1">已寄出</span>
                </div>
                <div className="flex-1 flex flex-col items-center px-2">
                    <span className="text-3xl font-bold text-white">{user.stats.received}</span>
                    <span className="text-xs text-slate-500 uppercase tracking-wider mt-1">已接收</span>
                </div>
                <div className="flex-1 flex flex-col items-center px-2">
                    <span className="text-3xl font-bold text-primary">{user.stats.locked}</span>
                    <span className="text-xs text-slate-500 uppercase tracking-wider mt-1">封存中</span>
                </div>
            </div>

            {/* Menu List */}
            <div className="flex flex-col gap-3 animate-fade-in-up md:grid md:grid-cols-2 md:gap-4">
                <div className="col-span-2">
                    <SectionTitle title="一般設定" />
                </div>
                
                <MenuItem icon="inventory_2" label="封存信件管理" onClick={() => onNavigate(Screen.ArchivedManagement)} />
                <MenuItem icon="manage_accounts" label="帳號設定" onClick={() => onNavigate(Screen.AccountSettings)} />
                <MenuItem icon="notifications" label="通知設定" badge="2" onClick={() => onNavigate(Screen.NotificationSettings)} />
                <MenuItem icon="lock" label="隱私與安全" onClick={() => onNavigate(Screen.PrivacySettings)} />
                
                <div className="col-span-2 h-4"></div>
                <div className="col-span-2">
                     <SectionTitle title="支援與關於" />
                </div>
                
                <MenuItem icon="help" label="使用說明" onClick={() => onNavigate(Screen.Help)} />
                <MenuItem icon="info" label="關於我們" onClick={() => onNavigate(Screen.About)} />
                
                <button 
                    onClick={onLogout}
                    className="col-span-2 mt-6 flex items-center gap-3 p-4 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors w-full group"
                >
                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon name="logout" className="text-[20px]" />
                    </div>
                    <span className="font-medium">登出會員</span>
                </button>
            </div>
        </div>
        </div>
    </PageLayout>
  );
};

// -- Helper Components --

const SectionTitle = ({ title }: { title: string }) => (
  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-2 mb-1">{title}</h3>
);

const MenuItem = ({ icon, label, badge, onClick }: { icon: string, label: string, badge?: string, onClick?: () => void }) => (
  <button onClick={onClick} className="flex items-center justify-between p-4 bg-card-dark rounded-xl border border-transparent hover:border-white/5 hover:bg-subtle-dark/60 transition-all active:scale-[0.99] group w-full">
     <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-subtle-dark flex items-center justify-center text-slate-400 group-hover:text-white transition-colors">
           <Icon name={icon} className="text-[20px]" />
        </div>
        <span className="text-base text-slate-200 font-medium group-hover:text-white">{label}</span>
     </div>
     <div className="flex items-center gap-2">
        {badge && (
          <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg shadow-primary/20">
            {badge}
          </span>
        )}
        <Icon name="chevron_right" className="text-slate-600 group-hover:text-slate-400" />
     </div>
  </button>
);
