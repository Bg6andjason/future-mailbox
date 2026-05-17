import React, { useState } from 'react';
import { Letter } from '../types';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';

interface ArchivedManagementScreenProps {
  letters: Letter[];
  onBack: () => void;
  onDelete: (ids: string[]) => void;
  onOpenLetter: (letter: Letter) => void;
}

export const ArchivedManagementScreen: React.FC<ArchivedManagementScreenProps> = ({ letters, onBack, onDelete, onOpenLetter }) => {
  // Filter Logic: Show only letters that are ARCHIVED, NOT DELETED, and NOT LOCKED (Ready).
  const manageLetters = letters.filter(l => l.isArchived && !l.isDeleted && !l.isLocked);

  const [isEditing, setIsEditing] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Delete Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [idsToDelete, setIdsToDelete] = useState<string[]>([]);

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
      // Cancel edit mode
      setIsEditing(false);
      setSelectedIds(new Set());
    } else {
      setIsEditing(true);
    }
  };

  const promptDelete = (ids: string[]) => {
      setIdsToDelete(ids);
      setShowDeleteModal(true);
  };

  const confirmDelete = () => {
      onDelete(idsToDelete);
      setShowDeleteModal(false);
      setIdsToDelete([]);
      
      // Reset Selection & Edit Mode if it was a batch delete
      if (isEditing) {
          setIsEditing(false);
          setSelectedIds(new Set());
      }
  };

  const cancelDelete = () => {
      setShowDeleteModal(false);
      setIdsToDelete([]);
  };

  const handleBatchDelete = () => {
    if (selectedIds.size > 0) {
      promptDelete(Array.from(selectedIds));
    }
  };
  
  const handleSingleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      promptDelete([id]);
  };

  return (
    <SwipeBackPage onBack={onBack} disabled={isEditing}>
        <div className="min-h-screen flex flex-col bg-background-dark text-white font-display overflow-hidden relative">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-background-dark/95 backdrop-blur-xl border-b border-subtle-dark/50 transition-all duration-300">
            <div className="px-5 md:px-8 py-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <button 
                    id="ob-back-btn"
                    onClick={onBack}
                    className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200"
                >
                    <Icon name="arrow_back" className="text-lg" />
                    <span className="text-sm font-medium">返回</span>
                </button>
                <div className="md:hidden w-8"></div> {/* Mobile spacer */}
                <h1 className="text-2xl font-bold tracking-wide">封存信件管理</h1>
            </div>
            
            <button 
                onClick={handleEditToggle}
                disabled={manageLetters.length === 0}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${isEditing ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-primary hover:bg-primary/10'} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {isEditing ? '完成' : '編輯'}
            </button>
            </div>
        </header>

        {/* Content */}
        <main className={`flex-1 overflow-y-auto transition-all duration-300 ${isEditing ? 'pb-24' : 'pb-6'}`}>
            <div className="px-5 md:px-8 py-6">
                {manageLetters.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 opacity-50 animate-fade-in">
                        <Icon name="inventory_2" className="text-5xl text-gray-500 mb-4" />
                        <p className="text-gray-400">沒有封存的信件</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3">
                    {manageLetters.map(letter => (
                        <ArchivedListItem 
                            key={letter.id}
                            letter={letter}
                            isEditing={isEditing}
                            isSelected={selectedIds.has(letter.id)}
                            onToggleSelect={() => toggleSelection(letter.id)}
                            onDelete={(e) => handleSingleDelete(e, letter.id)}
                            onClick={() => {
                                if (isEditing) {
                                    toggleSelection(letter.id);
                                } else {
                                    onOpenLetter(letter);
                                }
                            }}
                        />
                    ))}
                    </div>
                )}
            </div>
        </main>

        {/* Edit Mode Action Bar */}
        <div className={`fixed bottom-0 left-0 right-0 z-40 bg-card-dark border-t border-subtle-dark transition-transform duration-300 pb-[env(safe-area-inset-bottom)] ${isEditing ? 'translate-y-0' : 'translate-y-full'}`}>
            {/* h-[61px] is exactly 64px (h-16) - 3px */}
            <div className="h-[61px] flex items-center justify-between px-6">
                <button 
                    onClick={() => {
                        if (selectedIds.size === manageLetters.length) {
                            setSelectedIds(new Set());
                        } else {
                            setSelectedIds(new Set(manageLetters.map(l => l.id)));
                        }
                    }}
                    className="text-slate-400 font-medium text-sm disabled:opacity-50 hover:text-white transition-colors"
                    disabled={manageLetters.length === 0}
                >
                    {selectedIds.size === manageLetters.length && manageLetters.length > 0 ? '取消全選' : '全選'}
                </button>
                <span className="text-slate-200 text-sm font-semibold">已選擇 {selectedIds.size} 項</span>
                <button 
                    onClick={handleBatchDelete}
                    className="flex items-center gap-2 px-5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-full font-medium text-sm transition-colors border border-red-500/10 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-transparent disabled:border-transparent disabled:text-slate-600"
                    disabled={selectedIds.size === 0}
                >
                    <Icon name="delete" className="text-[18px]" />
                    刪除
                </button>
            </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 animate-fade-in">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={cancelDelete}></div>
            
            {/* Modal */}
            <div className="relative bg-card-dark border border-white/10 rounded-2xl w-full max-w-sm p-6 shadow-2xl transform transition-all scale-100">
                <div className="flex flex-col items-center text-center gap-4">
                <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 mb-2 ring-1 ring-red-500/20">
                    <Icon name="delete_forever" className="text-3xl" />
                </div>
                
                <h3 className="text-xl font-bold text-white">確定要刪除嗎？</h3>
                
                <div className="text-slate-400 text-sm leading-relaxed">
                    <p>您即將刪除 <span className="text-white font-bold">{idsToDelete.length}</span> 封信件。</p>
                    <p className="text-xs text-slate-500 mt-2 bg-black/20 p-2 rounded-lg">
                        注意：此動作將清除信件內容，但在時光機中會保留「已刪除」的紀錄。
                    </p>
                </div>

                <div className="flex gap-3 w-full mt-4">
                    <button 
                    onClick={cancelDelete}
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
    </SwipeBackPage>
  );
};

// -- Helper Component --

interface ArchivedListItemProps {
    letter: Letter;
    isEditing: boolean;
    isSelected: boolean;
    onToggleSelect: () => void;
    onDelete: (e: React.MouseEvent) => void;
    onClick: () => void;
}

const ArchivedListItem: React.FC<ArchivedListItemProps> = ({ 
    letter, isEditing, isSelected, onToggleSelect, onDelete, onClick 
}) => {
    return (
        <div className="relative h-[88px] w-full select-none group">
            <div 
                className="relative h-full z-10 overflow-visible flex items-center"
            >
                {/* Selection Checkbox (Visible in Edit Mode) */}
                <div 
                    className={`absolute left-0 z-10 flex items-center justify-center w-12 h-full cursor-pointer transition-all duration-300 transform ${isEditing ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8 pointer-events-none'}`}
                    onClick={(e) => { e.stopPropagation(); onToggleSelect(); }}
                >
                    <div className={`w-5 h-5 rounded-md border border-slate-500 flex items-center justify-center transition-all ${isSelected ? 'bg-primary border-primary' : 'bg-transparent'}`}>
                        {isSelected && <Icon name="check" className="text-white text-sm" />}
                    </div>
                </div>

                {/* Main Card */}
                <div 
                    onClick={onClick}
                    className={`w-full h-full flex items-center justify-between p-4 bg-card-dark rounded-xl border border-white/5 hover:border-white/10 transition-all duration-300
                         ${isEditing ? 'translate-x-12 w-[calc(100%-48px)]' : 'translate-x-0'}
                    `}
                >
                    <div className="flex items-start gap-4 flex-1 min-w-0 pointer-events-none">
                        <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-primary/20 text-primary`}>
                            <Icon name="drafts" className="text-xl" filled />
                        </div>
                        <div className="flex flex-col min-w-0 pr-2">
                            <h3 className="text-base font-semibold text-white truncate">{letter.title}</h3>
                            <p className="text-xs text-slate-500 mt-1 truncate">
                                封存於 {letter.dateCreated}
                            </p>
                        </div>
                    </div>
                    
                    {/* Delete Button (Visible in Normal Mode) - CAPSULE STYLE */}
                    {!isEditing && (
                        <button 
                            onClick={onDelete}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors z-20 border border-red-500/10"
                        >
                            <Icon name="delete" className="text-lg" />
                            <span className="text-xs font-bold">刪除</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};