import React, { useRef, useState } from 'react';
import { Letter } from '../types';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface LetterDetailScreenProps {
  letter: Letter;
  onBack: () => void;
  onArchive?: (id: string) => void;
  onDelete?: (ids: string[]) => void;
  onUpdate?: (id: string, updates: Partial<Letter>) => void;
}

export const LetterDetailScreen: React.FC<LetterDetailScreenProps> = ({ letter, onBack, onArchive, onDelete, onUpdate }) => {
  const isLocked = letter.isLocked;
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleArchiveClick = () => {
    if (onArchive) {
        onArchive(letter.id);
        onBack();
    }
  };

  const handlePromptDelete = () => {
      setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
      if (onDelete) {
          onDelete([letter.id]);
          setShowDeleteModal(false);
          onBack();
      }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onUpdate) {
      const url = URL.createObjectURL(file);
      onUpdate(letter.id, { imageUrl: url });
    }
  };

  // Render Delete Confirmation Modal
  const renderDeleteModal = () => (
    showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-fade-in">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDeleteModal(false)}></div>
          
          {/* Modal */}
          <div className="relative bg-card-dark border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl transform transition-all scale-100">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 mb-2 ring-1 ring-red-500/20">
                 <Icon name="delete_forever" className="text-3xl" />
              </div>
              
              <h3 className="text-xl font-bold text-white">確定要刪除嗎？</h3>
              
              <div className="text-slate-400 text-sm leading-relaxed">
                <p>您即將永久刪除這封信。</p>
                <p className="text-xs text-slate-500 mt-2 bg-black/20 p-2 rounded-lg">
                    注意：此動作將無法復原。
                </p>
              </div>

              <div className="flex gap-3 w-full mt-4">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 py-3 px-4 rounded-xl bg-subtle-dark text-slate-300 font-medium hover:bg-slate-700 hover:text-white transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={handleConfirmDelete}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-colors shadow-lg shadow-red-500/20"
                >
                  確認刪除
                </button>
              </div>
            </div>
          </div>
        </div>
    )
  );

  if (isLocked) {
    return (
      <SwipeBackPage onBack={onBack}>
        <div className="bg-background-dark font-display antialiased text-white min-h-screen flex flex-col overflow-hidden">
            {renderDeleteModal()}
            <header className="flex items-center justify-between px-4 pt-6 pb-2 z-20">
            <button 
                id="ob-back-btn"
                onClick={onBack}
                className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200"
            >
                <Icon name="arrow_back" className="text-xl" />
                <span className="text-sm font-medium">返回</span>
            </button>
            <div className="md:hidden w-10"></div>
            
            <span className="text-xs font-medium tracking-widest uppercase text-slate-500">{letter.dateCreated}</span>
            <div className="w-20"></div> {/* Spacer balance */}
            </header>

            <main className="flex-1 flex flex-col items-center justify-center px-6 relative w-full max-w-md mx-auto">
            <div className="mb-8 text-center space-y-2">
                <h1 className="text-2xl md:text-3xl font-light tracking-wide text-slate-300">{letter.title}</h1>
                <p className="text-sm text-slate-500 font-light">寫給未來的自己</p>
            </div>

            <div className="relative w-full aspect-[4/5] max-h-[460px] mb-10 group cursor-default">
                {/* Background Image if exists, blurred */}
                {letter.imageUrl && (
                    <div className="absolute inset-0 z-0">
                        <img src={letter.imageUrl} alt="" className="w-full h-full object-cover opacity-30 blur-md rounded-2xl" />
                    </div>
                )}

                <div className={`absolute inset-0 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col items-center justify-center ${!letter.imageUrl && 'noise-texture'}`}>
                {/* Blur Effects (only if no image for cleaner look) */}
                {!letter.imageUrl && (
                    <div className="absolute inset-0 opacity-10 w-full h-full p-8 flex flex-col gap-4 pointer-events-none">
                        <div className="h-4 w-3/4 bg-white/20 rounded-full blur-sm"></div>
                        <div className="h-4 w-full bg-white/20 rounded-full blur-sm"></div>
                        <div className="h-4 w-5/6 bg-white/20 rounded-full blur-sm"></div>
                        <div className="mt-8 h-4 w-full bg-white/20 rounded-full blur-sm"></div>
                    </div>
                )}

                {/* Lock Icon */}
                <div className="relative z-10 flex flex-col items-center justify-center">
                    <div className="size-20 rounded-full bg-background-dark/80 flex items-center justify-center mb-6 shadow-inner ring-1 ring-white/5 backdrop-blur-md">
                    <Icon name="lock" className="text-4xl text-slate-500" />
                    </div>
                </div>

                {/* Countdown */}
                <div className="relative z-10 w-full px-6">
                    <div className="flex gap-3 justify-center text-center">
                    <div className="flex flex-col items-center">
                        <div className="text-3xl font-mono font-bold text-white tracking-tighter text-glow">345</div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mt-1">天</div>
                    </div>
                    <div className="text-2xl font-light text-slate-700 pt-1">:</div>
                    <div className="flex flex-col items-center">
                        <div className="text-3xl font-mono font-bold text-white tracking-tighter text-glow">12</div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mt-1">小時</div>
                    </div>
                    <div className="text-2xl font-light text-slate-700 pt-1">:</div>
                    <div className="flex flex-col items-center">
                        <div className="text-3xl font-mono font-bold text-white tracking-tighter text-glow">45</div>
                        <div className="text-[10px] uppercase tracking-wider text-slate-500 mt-1">分</div>
                    </div>
                    </div>

                    <div className="mt-8 flex justify-center">
                    <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
                        <Icon name="event" className="text-sm mr-2 text-primary" />
                        <span className="text-xs font-medium text-slate-400">解鎖於 {letter.unlockDate}</span>
                    </div>
                    </div>
                </div>
                </div>
            </div>

            <div className="text-center px-8 opacity-80">
                <p className="text-sm md:text-base font-normal leading-relaxed text-slate-400 tracking-wide italic">
                「現在還不是回頭看的時候。」
                </p>
            </div>
            </main>

            <footer className="p-6 text-center">
            <div className="w-12 h-1 bg-slate-800 rounded-full mx-auto mb-4"></div>
            </footer>
        </div>
      </SwipeBackPage>
    );
  }

  // Unlocked View
  return (
    <SwipeBackPage onBack={onBack}>
        <div className="bg-background-dark font-display antialiased text-white selection:bg-primary/30 min-h-screen">
            {renderDeleteModal()}
            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload}
            />

            <div className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden">
                {/* Extended Header / Hero Image */}
                <div className="relative w-full">
                    {letter.imageUrl ? (
                        <div className="relative w-full h-[40vh] group">
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background-dark/20 to-background-dark z-10"></div>
                            <img src={letter.imageUrl} alt="Cover" className="w-full h-full object-cover" />
                            
                            {/* Back Button */}
                            <div className="absolute top-4 left-4 z-50">
                                <button 
                                    id="ob-back-btn"
                                    onClick={onBack} 
                                    className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white/90 border border-white/10 transition-colors"
                                >
                                    <Icon name="arrow_back" className="text-lg" />
                                    <span className="text-sm font-medium">返回</span>
                                </button>
                            </div>

                            {/* Edit Image Button Overlay */}
                            <div className="absolute bottom-4 right-4 z-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex items-center gap-2 px-3 py-2 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full text-white/90 border border-white/10 transition-colors"
                                >
                                    <Icon name="photo_camera" className="text-[18px]" />
                                    <span className="text-xs font-medium">更換封面</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="relative w-full pt-16 pb-6 px-4 bg-gradient-to-b from-background-dark/50 to-background-dark">
                            <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3">
                                <button 
                                    id="ob-back-btn"
                                    onClick={onBack} 
                                    className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200"
                                >
                                    <Icon name="arrow_back" className="text-lg" />
                                    <span className="text-sm font-medium">返回</span>
                                </button>
                            </header>
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="mx-auto flex items-center gap-2 px-4 py-2 bg-subtle-dark hover:bg-white/10 rounded-full text-slate-400 hover:text-white transition-colors border border-white/5"
                            >
                                <Icon name="add_photo_alternate" className="text-[20px]" />
                                <span className="text-sm">新增封面圖片</span>
                            </button>
                        </div>
                    )}
                </div>

                <main className={`flex-1 px-6 pb-20 max-w-2xl mx-auto w-full ${letter.imageUrl ? '-mt-10 relative z-20' : ''}`}>
                    <div className="mb-10 animate-fade-in-up">
                        <h1 className={`text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight mb-3 ${letter.imageUrl && 'text-glow drop-shadow-lg'}`}>
                            {letter.title}
                        </h1>
                        <div className="flex items-center gap-2 text-[#9da9b8]">
                            <Icon name="calendar_today" className="text-[18px]" />
                            <p className="text-sm font-medium">寫於 {letter.dateCreated}</p>
                        </div>
                    </div>

                    <article className="font-serif text-lg md:text-xl leading-[1.8] text-gray-200 whitespace-pre-wrap tracking-wide">
                        {letter.content}
                    </article>

                    <div className="flex justify-center py-12 opacity-50">
                        <Icon name="more_horiz" className="text-gray-600" />
                    </div>

                    <div className="flex flex-col items-center gap-4 mt-8">
                        {letter.isArchived ? (
                            <button 
                                onClick={handlePromptDelete}
                                className="w-full sm:w-auto min-w-[200px] flex items-center justify-center gap-2 px-6 py-3.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-full font-display font-medium text-sm transition-all duration-200 border border-red-500/20 active:scale-95"
                            >
                                <Icon name="delete_forever" className="text-[20px]" />
                                <span>永久刪除</span>
                            </button>
                        ) : (
                            <>
                                <button className="relative w-full sm:w-auto min-w-[200px] flex items-center justify-center gap-2 px-6 py-3.5 bg-primary hover:bg-primary/90 text-white rounded-full font-display font-medium text-sm transition-all duration-200 shadow-lg shadow-primary/20 hover:shadow-primary/40 active:scale-95">
                                    <Icon name="ios_share" className="text-[20px]" />
                                    <span>以圖片分享</span>
                                </button>
                                <button 
                                    onClick={handleArchiveClick}
                                    className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white font-display font-medium text-sm transition-colors duration-200"
                                >
                                    <Icon name="archive" className="text-[20px]" />
                                    <span>移至封存</span>
                                </button>
                            </>
                        )}
                    </div>
                </main>
            </div>
        </div>
    </SwipeBackPage>
  );
};