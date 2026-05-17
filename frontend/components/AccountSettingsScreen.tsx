import React, { useState, useRef } from 'react';
import { User } from '../types';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface AccountSettingsScreenProps {
  user: User;
  onBack: () => void;
  onUpdateUser: (updates: Partial<User>) => void;
  onLogout: () => void;
}

export const AccountSettingsScreen: React.FC<AccountSettingsScreenProps> = ({ user, onBack, onUpdateUser, onLogout }) => {
  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const url = URL.createObjectURL(file);
        onUpdateUser({ avatarUrl: url });
    }
  };

  const handleSaveProfile = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
        onUpdateUser({ name });
        setIsLoading(false);
        showToast();
    }, 800);
  };

  const handleUpdatePassword = () => {
      if (!currentPassword || !newPassword || !confirmPassword) return;
      if (newPassword !== confirmPassword) {
          alert("新密碼與確認密碼不符");
          return;
      }
      setIsLoading(true);
      setTimeout(() => {
          setIsLoading(false);
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
          showToast();
      }, 800);
  };

  const showToast = () => {
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 3000);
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
                        <h1 className="text-xl font-bold tracking-wide">帳號設定</h1>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-3xl px-5 md:px-8 py-8 flex flex-col gap-8 pb-32">
                
                {/* 1. Public Profile Section */}
                <section className="animate-fade-in-up">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">公開資料</h2>
                    <div className="bg-card-dark rounded-2xl border border-white/5 p-6 shadow-sm">
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            {/* Avatar */}
                            <div className="flex flex-col items-center gap-3 shrink-0 mx-auto md:mx-0">
                                <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                    <img 
                                        src={user.avatarUrl} 
                                        alt="Avatar" 
                                        className="w-24 h-24 rounded-full object-cover border-4 border-subtle-dark group-hover:border-primary/50 transition-colors"
                                    />
                                    <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Icon name="photo_camera" className="text-white text-2xl" />
                                    </div>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*" 
                                        onChange={handleAvatarChange}
                                    />
                                </div>
                                <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="text-xs text-primary hover:text-teal-400 font-medium"
                                >
                                    更換大頭貼
                                </button>
                            </div>

                            {/* Form Fields */}
                            <div className="flex-1 w-full space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm text-slate-400 font-medium">顯示名稱</label>
                                    <input 
                                        type="text" 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-subtle-dark/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-slate-600"
                                    />
                                </div>
                                <div className="space-y-2 opacity-60 cursor-not-allowed">
                                    <label className="text-sm text-slate-400 font-medium">電子郵件 (無法變更)</label>
                                    <div className="w-full bg-subtle-dark/30 border border-white/5 rounded-xl px-4 py-3 text-slate-400 flex items-center gap-2">
                                        <Icon name="lock" className="text-xs" />
                                        {user.email}
                                    </div>
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button 
                                        onClick={handleSaveProfile}
                                        disabled={name === user.name || isLoading}
                                        className="px-6 py-2.5 bg-primary hover:bg-teal-600 disabled:opacity-50 disabled:bg-subtle-dark disabled:text-slate-500 rounded-lg text-sm font-bold text-white transition-all shadow-lg shadow-primary/20 disabled:shadow-none"
                                    >
                                        {isLoading ? '儲存中...' : '儲存變更'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Security Section */}
                <section className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 ml-1">安全性</h2>
                    <div className="bg-card-dark rounded-2xl border border-white/5 p-6 shadow-sm space-y-5">
                        <div className="space-y-2">
                            <label className="text-sm text-slate-400 font-medium">目前密碼</label>
                            <input 
                                type="password" 
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="輸入目前的密碼"
                                className="w-full bg-subtle-dark/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-slate-600"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-medium">新密碼</label>
                                <input 
                                    type="password" 
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="輸入新密碼"
                                    className="w-full bg-subtle-dark/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-slate-600"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm text-slate-400 font-medium">確認新密碼</label>
                                <input 
                                    type="password" 
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="再次輸入新密碼"
                                    className="w-full bg-subtle-dark/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-slate-600"
                                />
                            </div>
                        </div>
                        
                        <div className="pt-2 flex justify-end">
                            <button 
                                onClick={handleUpdatePassword}
                                disabled={!currentPassword || !newPassword || !confirmPassword || isLoading}
                                className="px-6 py-2.5 bg-subtle-dark hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium text-white transition-all border border-white/5"
                            >
                                {isLoading ? '更新中...' : '更新密碼'}
                            </button>
                        </div>
                    </div>
                </section>

                {/* 3. Danger Zone */}
                <section className="animate-fade-in-up" style={{ animationDelay: '200ms' }}>
                    <h2 className="text-sm font-bold text-red-500/80 uppercase tracking-widest mb-4 ml-1">危險區域</h2>
                    <div className="bg-red-500/5 rounded-2xl border border-red-500/10 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div>
                            <h3 className="text-white font-bold mb-1">刪除帳號</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">
                                一旦刪除帳號，您的所有信件、草稿與時光膠囊將會永久消失，且無法復原。
                            </p>
                        </div>
                        <button 
                            onClick={() => {
                                if(window.confirm('確定要刪除帳號嗎？此動作無法復原。')) {
                                    onLogout();
                                }
                            }}
                            className="shrink-0 px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-sm font-bold transition-colors whitespace-nowrap"
                        >
                            刪除我的帳號
                        </button>
                    </div>
                </section>
            </main>

            {/* Success Toast */}
            <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 bg-primary text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 transition-all duration-300 z-50 ${showSuccessToast ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
                <Icon name="check_circle" className="text-xl" />
                <span className="font-medium text-sm">設定已更新成功</span>
            </div>
        </div>
    </SwipeBackPage>
  );
};