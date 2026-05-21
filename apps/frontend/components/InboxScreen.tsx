import React, { useState } from 'react';
import { Letter, LetterStatus, Screen, User } from '../types';
import { Icon } from './Icon';
import { PageLayout } from './PageLayout';

interface InboxScreenProps {
  letters: Letter[];
  user: User | null;
  onOpenLetter: (letter: Letter) => void;
  onCompose: () => void;
  onNavigate: (screen: Screen) => void;
  onArchiveLetters: (ids: string[]) => void;
  onDemoUnseal?: () => void;
  showDemoUnsealButton?: boolean;
}

export const InboxScreen: React.FC<InboxScreenProps> = ({
  letters,
  user,
  onOpenLetter,
  onCompose,
  onNavigate,
  onArchiveLetters,
  onDemoUnseal,
  showDemoUnsealButton = false,
}) => {
  const [filter, setFilter] = useState<'all' | 'new' | 'ready' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Filter letters: Not drafts, Not already archived, and match Search Query
  const filteredLetters = letters.filter(l => {
    if (l.status === 'draft') return false;
    if (l.isArchived) return false;

    // Search Logic
    if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = l.title.toLowerCase().includes(query);
        const matchesPreview = l.preview.toLowerCase().includes(query);
        if (!matchesTitle && !matchesPreview) return false;
    }

    if (filter === 'all') return true;
    if (filter === 'new') return l.status === 'new_arrival';
    if (filter === 'ready') return l.status === 'ready' || l.status === 'new_arrival';
    if (filter === 'locked') return l.status === 'locked' || l.status === 'future';
    return true;
  });

  // Derived list of letters that CAN be selected (only 'ready' or 'new_arrival' letters)
  const selectableLetters = filteredLetters.filter(l => l.status === 'ready' || l.status === 'new_arrival');

  const toggleSelection = (id: string) => {
    // Check if letter allows selection
    const letter = letters.find(l => l.id === id);
    if (!letter || (letter.status !== 'ready' && letter.status !== 'new_arrival')) return;

    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel edit mode
      setIsEditing(false);
      setSelectedIds(new Set());
    } else {
      setIsEditing(true);
    }
  };

  const handleBatchArchive = () => {
    if (selectedIds.size > 0) {
      onArchiveLetters(Array.from(selectedIds));
      setIsEditing(false);
      setSelectedIds(new Set());
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.size === selectableLetters.length && selectableLetters.length > 0) {
        setSelectedIds(new Set());
    } else {
        setSelectedIds(new Set(selectableLetters.map(l => l.id)));
    }
  };

  // FAB Component
  const FAB = (
      <button 
        id="ob-inbox-fab"
        onClick={onCompose}
        className={`fixed bottom-24 right-6 md:bottom-12 md:right-12 group flex items-center justify-center w-14 h-14 bg-primary text-white rounded-full shadow-[0_8px_30px_rgb(94,141,131,0.4)] hover:shadow-[0_8px_40px_rgb(94,141,131,0.6)] hover:scale-105 transition-all duration-300 z-50 focus:outline-none ${isEditing ? 'translate-y-32 opacity-0' : 'translate-y-0 opacity-100'}`}
      >
        <Icon name="edit" className="text-[28px] group-hover:rotate-12 transition-transform duration-300" />
      </button>
  );

  return (
    <PageLayout activeScreen={Screen.Inbox} onNavigate={onNavigate} user={user} fab={FAB} showMobileNav={!isEditing}>
      <div className="relative min-h-full flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background-dark/95 backdrop-blur-xl border-b border-subtle-dark/50 transition-all">
            <div className="px-5 md:px-8 py-6 flex items-center justify-between gap-3">
                <h1 className="text-2xl md:text-[34px] font-bold text-white tracking-tight leading-tight shrink-0">收件匣</h1>
                
                <div className="flex items-center justify-end gap-3 flex-1 min-w-0">
                    {/* Search Bar - Integrated in Header */}
                    <div className="relative group w-full max-w-[140px] md:max-w-[240px] transition-all focus-within:max-w-[180px] md:focus-within:max-w-[300px]">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors">
                            <Icon name="search" className="text-[18px]" />
                        </div>
                        <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="搜尋..."
                            className="w-full h-9 bg-card-dark/50 border border-white/5 rounded-full pl-9 pr-8 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:bg-card-dark focus:border-primary/30 transition-all"
                        />
                        {searchQuery && (
                            <button 
                                onClick={() => setSearchQuery('')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white p-1"
                            >
                                <Icon name="cancel" className="text-[14px]" filled />
                            </button>
                        )}
                    </div>

                    {showDemoUnsealButton && onDemoUnseal && (
                        <button
                            type="button"
                            onClick={onDemoUnseal}
                            className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 text-sm font-semibold text-amber-200 transition-colors hover:bg-amber-400/20 shrink-0"
                            aria-label="演示解封"
                            title="演示解封"
                        >
                            <Icon name="play_circle" className="text-[18px]" />
                            <span className="hidden md:inline">演示解封</span>
                        </button>
                    )}

                    {/* Edit Button */}
                    <button 
                        id="ob-edit-btn"
                        onClick={handleEditToggle}
                        className={`text-sm font-semibold transition-colors px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 ${isEditing ? 'bg-primary text-white' : 'text-primary hover:bg-primary/10'}`}
                    >
                        {isEditing ? '完成' : '編輯'}
                    </button>
                </div>
            </div>
        </header>

        {/* Content */}
        <div className={`flex-1 px-4 md:px-8 py-4 flex flex-col gap-6 transition-all duration-300 ${isEditing ? 'pb-32' : 'pb-24 md:pb-12'}`}>
            {/* Filter Tabs - Hidden when searching or editing to reduce clutter */}
            {!searchQuery && (
                <div className={`flex p-1 bg-card-dark rounded-xl transition-opacity duration-300 w-full overflow-x-auto no-scrollbar ${isEditing ? 'opacity-50 pointer-events-none' : ''}`}>
                {(['all', 'new', 'ready', 'locked'] as const).map((type) => (
                    <label key={type} className="flex-1 cursor-pointer min-w-[70px]">
                    <input 
                        type="radio" 
                        name="filter" 
                        value={type} 
                        checked={filter === type}
                        onChange={() => setFilter(type)}
                        className="sr-only"
                    />
                    <div className={`h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${filter === type ? 'bg-subtle-dark text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'}`}>
                        {type === 'all' ? '全部' : type === 'new' ? '新送達' : type === 'ready' ? '可開啟' : '已鎖定'}
                    </div>
                    </label>
                ))}
                </div>
            )}

            {/* Groups */}
            {filteredLetters.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 opacity-50">
                <Icon name={searchQuery ? "search_off" : "mark_as_unread"} className="text-5xl text-gray-500 mb-4" />
                <p className="text-gray-400">{searchQuery ? "找不到相關信件" : "沒有信件"}</p>
            </div>
            ) : (
            ['new', 'ready', 'future', 'locked'].map((statusGroup) => {
                const groupLetters = filteredLetters.filter(l => {
                    if (statusGroup === 'new') return l.status === 'new_arrival';
                    if (statusGroup === 'ready') return l.status === 'ready';
                    if (statusGroup === 'future') return l.status === 'future'; 
                    if (statusGroup === 'locked') return l.status === 'locked';
                    return false;
                });

                if (groupLetters.length === 0) return null;

                const groupTitle = 
                    statusGroup === 'new' ? '新送達' : 
                    statusGroup === 'ready' ? '可開啟' : 
                    statusGroup === 'future' ? '即將送達' : '未來的信';

                return (
                    <div key={statusGroup} className="flex flex-col gap-4">
                        <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
                            {groupTitle}
                        </h2>
                        
                        {/* Responsive Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                            {groupLetters.map(letter => {
                                const hasImage = !!letter.imageUrl;
                                const isNew = letter.status === 'new_arrival';
                                const isReady = letter.status === 'ready' || isNew;
                                const isSelected = selectedIds.has(letter.id);

                                return (
                                    <div key={letter.id} className="relative flex items-center group/card">
                                        {/* Selection Checkbox (Visible in Edit Mode) */}
                                        <div 
                                            className={`absolute left-4 top-4 z-30 transition-all duration-300 ${isEditing ? 'opacity-100 scale-100' : 'opacity-0 scale-0 pointer-events-none'}`}
                                            onClick={(e) => { 
                                                e.stopPropagation(); 
                                                if(isReady) toggleSelection(letter.id); 
                                            }}
                                        >
                                            {isReady ? (
                                                <div className={`w-6 h-6 rounded-full border border-white/50 flex items-center justify-center shadow-md cursor-pointer ${isSelected ? 'bg-primary border-primary' : 'bg-black/40 backdrop-blur-md'}`}>
                                                    {isSelected && <Icon name="check" className="text-white text-sm" />}
                                                </div>
                                            ) : (
                                                <div className="w-6 h-6 rounded-full border border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-center cursor-not-allowed">
                                                    <Icon name="lock" className="text-white/40 text-[12px]" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Container */}
                                        <div 
                                            onClick={() => {
                                                if (isEditing) {
                                                    if(isReady) toggleSelection(letter.id);
                                                } else {
                                                    onOpenLetter(letter);
                                                }
                                            }}
                                            className={`w-full h-full flex flex-col rounded-[32px] bg-card-dark overflow-hidden border transition-all duration-300 shadow-lg cursor-pointer relative transform-gpu
                                                ${isNew ? 'border-primary/50 shadow-[0_0_15px_rgba(94,141,131,0.2)]' : 'border-white/5 hover:border-white/10'}
                                                ${isEditing && isSelected ? 'ring-2 ring-primary transform scale-[0.98]' : ''}
                                                ${!isEditing ? 'hover:-translate-y-1 hover:shadow-xl' : ''}
                                                ${isEditing && !isReady ? 'opacity-60 grayscale-[0.3]' : ''}
                                            `}
                                        >
                                            {/* NEW Badge */}
                                            {isNew && !isEditing && (
                                                <div className="absolute top-4 right-4 z-20 px-2 py-1 bg-red-500 text-white text-[10px] font-bold rounded-full shadow-lg animate-pulse">
                                                    NEW
                                                </div>
                                            )}

                                            {/* Image Section */}
                                            {hasImage && (
                                                <div className="relative w-full h-48 overflow-hidden bg-surface-dark rounded-t-[32px]">
                                                    <img 
                                                        src={letter.imageUrl} 
                                                        className={`w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105 ${!isReady ? 'grayscale-[0.5] opacity-60' : ''}`}
                                                        alt="Cover"
                                                    />
                                                    {!isReady && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                                                            <div className="w-12 h-12 rounded-full bg-black/30 flex items-center justify-center backdrop-blur-md border border-white/10 text-white/80">
                                                                <Icon name="lock" className="" />
                                                            </div>
                                                        </div>
                                                    )}
                                                    {/* Blur overlay for New Arrival to tease */}
                                                    {isNew && (
                                                        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center">
                                                            <div className="w-12 h-12 rounded-full bg-primary/80 text-white flex items-center justify-center animate-bounce shadow-lg">
                                                                <Icon name="touch_app" className="text-xl" />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Text Section */}
                                            <div className={`flex flex-col gap-3 relative flex-1 bg-card-dark ${hasImage ? 'p-6' : 'p-6 min-h-[160px]'}`}>
                                                <div className="flex justify-between items-start gap-4">
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-[10px] font-bold tracking-widest uppercase text-slate-500">
                                                                {letter.dateCreated}
                                                            </span>
                                                            {isReady && !hasImage && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>}
                                                        </div>
                                                        <h3 className={`text-xl font-bold truncate leading-tight ${isReady ? 'text-white' : 'text-slate-400'}`}>
                                                            {letter.title}
                                                        </h3>
                                                    </div>
                                                    
                                                    {!hasImage && (
                                                        <div className={`flex items-center justify-center w-12 h-12 rounded-2xl shrink-0 ${isReady ? 'bg-primary/10 text-primary' : 'bg-subtle-dark text-slate-500'}`}>
                                                            <Icon name={isReady ? 'drafts' : 'lock'} className="text-2xl" filled={isReady} />
                                                        </div>
                                                    )}
                                                </div>

                                                <p className={`text-sm leading-relaxed line-clamp-2 ${isReady ? 'text-slate-400' : 'text-slate-600 blur-[3px] select-none'}`}>
                                                    {letter.preview || "沒有預覽內容..."}
                                                </p>

                                                <div className="pt-3 flex items-center justify-between border-t border-white/5 mt-auto">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-2 h-2 rounded-full ${isNew ? 'bg-red-500 animate-pulse' : isReady ? 'bg-primary' : 'bg-slate-600'}`}></div>
                                                        <span className={`text-xs font-medium ${isNew ? 'text-white font-bold' : 'text-slate-400'}`}>
                                                            {isNew ? '新送達！' : isReady ? '現在可讀' : letter.unlockDate ? `解鎖於 ${letter.unlockDate}` : '未解鎖'}
                                                        </span>
                                                    </div>
                                                    {isReady && !isEditing && (
                                                        <Icon name="arrow_forward" className="text-slate-500 text-lg group-hover/card:text-primary transition-colors transform group-hover/card:translate-x-1" />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })
            )}
        </div>

        {/* Edit Mode Action Bar */}
        <div className={`
             z-30 bg-card-dark border-t border-subtle-dark pb-[env(safe-area-inset-bottom)] transition-all duration-300 w-full
             fixed bottom-0 left-0 right-0 
             md:sticky md:bottom-0 md:left-auto md:right-auto
             ${isEditing ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}
        `}>
            <div className="h-[68px] flex items-center justify-between px-6 md:px-8">
                <button 
                    onClick={handleSelectAll}
                    className="text-slate-400 font-medium text-sm disabled:opacity-50 hover:text-white transition-colors"
                    disabled={selectableLetters.length === 0}
                >
                    {selectedIds.size === selectableLetters.length && selectableLetters.length > 0 ? '取消全選' : '全選可封存信件'}
                </button>
                <span className="text-slate-200 text-sm font-semibold">已選擇 {selectedIds.size} 項</span>
                <button 
                    onClick={handleBatchArchive}
                    className="text-primary font-medium text-sm flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/10 px-4 py-2 rounded-lg transition-colors"
                    disabled={selectedIds.size === 0}
                >
                    <Icon name="inventory_2" className="text-[20px]" />
                    封存
                </button>
            </div>
        </div>
      </div>
    </PageLayout>
  );
};
