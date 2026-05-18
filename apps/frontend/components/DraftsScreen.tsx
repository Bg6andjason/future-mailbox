import React, { useState } from 'react';
import { Letter, Screen, User } from '../types';
import { Icon } from './Icon';
import { PageLayout } from './PageLayout';

interface DraftsScreenProps {
  letters: Letter[];
  user: User | null;
  onEditDraft: (letter: Letter) => void;
  onNavigate: (screen: Screen) => void;
  onCompose: () => void;
  onDelete?: (ids: string[]) => void;
}

export const DraftsScreen: React.FC<DraftsScreenProps> = ({ letters, user, onEditDraft, onNavigate, onCompose, onDelete }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const drafts = letters.filter(l => {
      if (l.status !== 'draft') return false;
      if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const matchesTitle = l.title.toLowerCase().includes(query);
          const matchesContent = (l.content || '').toLowerCase().includes(query);
          if (!matchesTitle && !matchesContent) return false;
      }
      return true;
  });

  const toggleSelection = (id: string) => {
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
      setIsEditing(false);
      setSelectedIds(new Set());
    } else {
      setIsEditing(true);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.size === drafts.length && drafts.length > 0) {
        setSelectedIds(new Set());
    } else {
        setSelectedIds(new Set(drafts.map(l => l.id)));
    }
  };

  const confirmDelete = () => {
      if (onDelete && selectedIds.size > 0) {
          onDelete(Array.from(selectedIds));
      }
      setShowDeleteModal(false);
      setIsEditing(false);
      setSelectedIds(new Set());
  };

  const FAB = (
      <button 
        onClick={onCompose}
        className={`fixed bottom-24 right-6 md:bottom-12 md:right-12 group flex items-center justify-center w-14 h-14 bg-subtle-dark hover:bg-primary text-white rounded-full shadow-lg hover:shadow-[0_8px_30px_rgb(94,141,131,0.4)] hover:scale-105 transition-all duration-300 z-50 focus:outline-none border border-white/10 ${isEditing ? 'translate-y-32 opacity-0' : 'translate-y-0 opacity-100'}`}
      >
        <Icon name="add" className="text-[28px] group-hover:rotate-90 transition-transform duration-300" />
      </button>
  );

  return (
    <PageLayout activeScreen={Screen.Drafts} onNavigate={onNavigate} user={user} fab={FAB} showMobileNav={!isEditing}>
      <div className="relative min-h-full flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-background-dark/95 backdrop-blur-xl border-b border-subtle-dark/50 transition-all">
            <div className="px-5 md:px-8 py-6 flex items-center justify-between gap-3">
                 <h1 className="text-2xl md:text-[34px] font-bold text-white tracking-tight leading-tight shrink-0">草稿</h1>
                 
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

                    {/* Edit Button */}
                    <button 
                        onClick={handleEditToggle}
                        disabled={drafts.length === 0 && !isEditing}
                        className={`text-sm font-semibold transition-colors px-4 py-1.5 rounded-full whitespace-nowrap shrink-0 ${isEditing ? 'bg-primary text-white' : 'text-primary hover:bg-primary/10'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {isEditing ? '完成' : '編輯'}
                    </button>
                 </div>
            </div>
        </header>

        {/* Content */}
        <div className={`flex-1 px-4 md:px-8 py-6 flex flex-col gap-3 transition-all duration-300 ${isEditing ? 'pb-32' : 'pb-24 md:pb-12'}`}>
            {drafts.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center opacity-40 mt-20 animate-fade-in">
                    <div className="w-20 h-20 bg-subtle-dark rounded-full flex items-center justify-center mb-6">
                        <Icon name={searchQuery ? "search_off" : "edit_note"} className="text-4xl text-slate-400" />
                    </div>
                    <p className="text-slate-400 font-medium tracking-wide">{searchQuery ? "找不到相關草稿" : "沒有草稿"}</p>
                    {!searchQuery && <p className="text-slate-600 text-sm mt-2">開始寫一封新信吧</p>}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up">
                {drafts.map(letter => {
                    const isSelected = selectedIds.has(letter.id);
                    return (
                        <div 
                            key={letter.id}
                            onClick={() => {
                                if(isEditing) toggleSelection(letter.id);
                                else onEditDraft(letter);
                            }}
                            className={`group relative flex flex-col p-5 rounded-2xl bg-card-dark transition-all duration-200 cursor-pointer border 
                                ${isEditing && isSelected ? 'ring-2 ring-primary border-transparent transform scale-[0.98]' : 'border-transparent hover:border-white/5 hover:bg-subtle-dark/60 active:scale-[0.99]'}
                                ${isEditing && !isSelected ? 'opacity-80' : ''}
                            `}
                        >
                            <div className="flex items-start gap-4 h-full">
                                {/* Icon / Checkbox */}
                                <div className={`flex items-center justify-center shrink-0 w-12 h-12 rounded-xl transition-colors ${isEditing && isSelected ? 'bg-primary text-white' : isEditing ? 'bg-black/40 border border-white/10' : 'bg-subtle-dark/50 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary'}`}>
                                    {isEditing ? (
                                        isSelected ? <Icon name="check" className="text-lg" /> : null
                                    ) : (
                                        <Icon name="edit" className="text-[24px]" />
                                    )}
                                </div>

                                <div className="flex flex-col gap-1 min-w-0 flex-1 h-full">
                                    <div className="flex items-center justify-between">
                                        <p className="text-base font-semibold text-white truncate group-hover:text-primary/90 transition-colors">
                                            {letter.title || "無標題"}
                                        </p>
                                        <span className="text-xs text-slate-500 font-medium">{letter.dateCreated}</span>
                                    </div>
                                    <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed opacity-80 group-hover:opacity-100 transition-opacity flex-1">
                                        {letter.content || letter.preview || "沒有內容..."}
                                    </p>
                                </div>
                                
                                {!isEditing && (
                                    <div className="shrink-0 self-center opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-1">
                                        <Icon name="chevron_right" className="text-slate-500" />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
                </div>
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
                    disabled={drafts.length === 0}
                >
                    {selectedIds.size === drafts.length && drafts.length > 0 ? '取消全選' : '全選'}
                </button>
                <span className="text-slate-200 text-sm font-semibold">已選擇 {selectedIds.size} 項</span>
                <button 
                    onClick={() => setShowDeleteModal(true)}
                    className="text-red-400 font-medium text-sm flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-red-500/10 px-4 py-2 rounded-lg transition-colors"
                    disabled={selectedIds.size === 0}
                >
                    <Icon name="delete" className="text-[20px]" />
                    刪除
                </button>
            </div>
        </div>

        {/* Delete Modal */}
        {showDeleteModal && (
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
                    <p>您即將永久刪除 <span className="text-white font-bold">{selectedIds.size}</span> 份草稿。</p>
                    <p className="text-xs text-slate-500 mt-2 bg-black/20 p-2 rounded-lg">
                        注意：此動作無法復原。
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
                    onClick={confirmDelete}
                    className="flex-1 py-3 px-4 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold transition-colors shadow-lg shadow-red-500/20"
                    >
                    確認刪除
                    </button>
                </div>
                </div>
            </div>
            </div>
        )}
      </div>
    </PageLayout>
  );
};