import React, { useState, useRef, useEffect } from 'react';
import { Icon } from './Icon';
import { Letter, LetterType } from '../types';
import { SwipeBackPage } from './SwipeBackPage';

interface ComposeScreenProps {
  onBack: () => void;
  onNext: (draftData: Partial<Letter>) => void;
  initialDraft?: Partial<Letter>;
  initialType?: LetterType;
}

export const ComposeScreen: React.FC<ComposeScreenProps> = ({ onBack, onNext, initialDraft, initialType }) => {
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [content, setContent] = useState(initialDraft?.content || '');
  const [imageUrl, setImageUrl] = useState<string | undefined>(initialDraft?.imageUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImageUrl(url);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering upload click
    setImageUrl(undefined);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleNextClick = () => {
    onNext({
        title: title || '無標題',
        content: content,
        imageUrl: imageUrl,
        preview: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
        dateCreated: initialDraft?.dateCreated || new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' }),
        type: initialType || initialDraft?.type // Pass the type forward
    });
  };

  const getTypeText = (type?: LetterType) => {
      switch(type) {
          case 'growth': return '成長型信件';
          case 'life_event': return '人生事件型信件';
          case 'support': return '支持型信件';
          case 'time_capsule': return '時間膠囊';
          default: return '未來信箱';
      }
  };

  return (
    <SwipeBackPage onBack={onBack}>
        <div className="bg-background-dark min-h-screen flex flex-col antialiased selection:bg-primary/30 selection:text-white">
        <header className="flex items-center justify-between px-4 py-4 z-20 sticky top-0 bg-background-dark/80 backdrop-blur-sm">
            <button 
            id="ob-back-btn"
            onClick={onBack}
            className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200"
            >
            <Icon name="arrow_back" className="text-lg" />
            <span className="text-sm font-medium">返回</span>
            </button>
            <div className="md:hidden w-10"></div> {/* Spacer for mobile */}

            <div className="text-xs font-semibold tracking-[0.2em] uppercase text-text-muted">
            {initialDraft && initialDraft.id ? '編輯草稿' : getTypeText(initialType)}
            </div>
            <div className="w-20"></div>
        </header>

        <main className="flex-1 flex flex-col px-6 md:px-8 max-w-3xl mx-auto w-full relative pb-32">
            <div className="mt-4 mb-6 opacity-60">
            <p className="text-text-muted text-sm font-medium tracking-wide">
                {initialDraft?.dateCreated || new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            </div>
            
            <div className="mb-6 relative group">
            <input 
                className="w-full bg-transparent border-none p-0 text-3xl md:text-4xl font-display font-bold text-white placeholder:text-slate-600 focus:ring-0 transition-opacity duration-300" 
                placeholder="標題" 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
            </div>

            {/* Hidden File Input */}
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload}
            />

            {/* Image Preview & Edit Area */}
            {imageUrl && (
                <div 
                    className="relative mb-8 rounded-2xl overflow-hidden group/image shadow-2xl cursor-pointer ring-1 ring-white/10"
                    onClick={() => fileInputRef.current?.click()}
                    title="點擊更換圖片"
                >
                    <img src={imageUrl} alt="Cover" className="w-full max-h-[300px] object-cover transition-transform duration-500 group-hover/image:scale-105" />
                    
                    {/* Overlay for Edit Actions */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/image:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[1px]">
                        <div className="flex items-center gap-4">
                            <button className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full text-white transition-colors">
                                <Icon name="photo_camera" className="text-[20px]" />
                                <span className="text-sm font-medium">更換圖片</span>
                            </button>
                        </div>
                    </div>

                    {/* Remove Button (Always accessible top right) */}
                    <div className="absolute top-3 right-3 z-10">
                        <button 
                            onClick={handleRemoveImage}
                            className="bg-black/50 hover:bg-red-500/90 text-white p-2 rounded-full backdrop-blur-sm transition-colors shadow-lg"
                            title="移除圖片"
                        >
                            <Icon name="close" className="text-[20px]" />
                        </button>
                    </div>
                </div>
            )}

            <div id="ob-compose-area" className="flex-1 relative h-full">
            <textarea 
                ref={textareaRef}
                className="w-full h-full min-h-[40vh] bg-transparent border-none p-0 text-lg md:text-xl font-serif text-slate-300 placeholder:text-slate-600 focus:ring-0 resize-none leading-relaxed" 
                placeholder="從這裡開始寫下給未來的文字..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
            ></textarea>
            </div>
        </main>

        <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none h-32 bg-gradient-to-t from-background-dark via-background-dark/90 to-transparent"></div>
        
        <footer className="fixed bottom-0 left-0 right-0 z-40 p-5 pb-8 safe-area-bottom">
            <div className="max-w-3xl mx-auto flex items-center gap-4">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className={`h-12 w-12 rounded-lg flex items-center justify-center transition-all duration-300 ${imageUrl ? 'bg-primary/20 text-primary' : 'bg-subtle-dark text-slate-300 hover:text-white hover:bg-slate-700'}`}
                title={imageUrl ? "更換圖片" : "新增圖片"}
            >
                <Icon name="add_photo_alternate" className="text-[24px]" />
            </button>

            <button 
                onClick={onBack}
                className="h-12 px-4 rounded-lg text-base font-medium text-slate-400 hover:text-white transition-colors focus:outline-none"
            >
                {initialDraft && initialDraft.id ? '儲存草稿' : '取消'}
            </button>
            
            <button 
                id="ob-compose-next"
                onClick={handleNextClick}
                disabled={!title && !content && !imageUrl}
                className="flex-1 h-12 bg-primary hover:bg-teal-600 active:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-base font-bold rounded-lg shadow-lg shadow-primary/20 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]"
            >
                <span>設定解鎖條件</span>
                <Icon name="lock_clock" className="text-[20px]" />
            </button>
            </div>
        </footer>
        </div>
    </SwipeBackPage>
  );
};