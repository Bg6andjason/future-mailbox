import React, { useState, useMemo } from 'react';
import { Letter, Screen, User } from '../types';
import { Icon } from './Icon';
import { PageLayout } from './PageLayout';

interface ArchiveScreenProps {
  letters: Letter[];
  user: User | null;
  onNavigate: (screen: Screen) => void;
  onOpenLetter: (letter: Letter) => void;
}

type SortOrder = 'created_desc' | 'created_asc' | 'unlock_asc';

export const ArchiveScreen: React.FC<ArchiveScreenProps> = ({ letters, user, onNavigate, onOpenLetter }) => {
  const [sortOrder, setSortOrder] = useState<SortOrder>('created_desc');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Track which archived letters have been revealed by the user
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  // Helper to parse Chinese date strings roughly for sorting
  // Formats: "2023年1月10日", "2023年1月 (你)"
  const parseDateString = (dateStr: string | undefined): number => {
    if (!dateStr) return 0;
    try {
        // Remove non-date characters like (你)
        const cleanStr = dateStr.replace(/\(.*?\)/g, '').trim();
        // Replace Chinese chars with slashes
        const formatStr = cleanStr.replace(/年/g, '/').replace(/月/g, '/').replace(/日/g, '');
        // Append day 1 if it looks like "YYYY/MM"
        const finalStr = formatStr.split('/').filter(Boolean).length === 2 ? `${formatStr}/1` : formatStr;
        return new Date(finalStr).getTime();
    } catch (e) {
        return 0;
    }
  };

  // Filter and Sort
  const sortedLetters = useMemo(() => {
      const timelineLetters = letters.filter(l => l.status !== 'draft');
      
      return [...timelineLetters].sort((a, b) => {
          if (sortOrder === 'created_desc') {
              return parseDateString(b.dateCreated) - parseDateString(a.dateCreated);
          } else if (sortOrder === 'created_asc') {
              return parseDateString(a.dateCreated) - parseDateString(b.dateCreated);
          } else if (sortOrder === 'unlock_asc') {
              // Handle missing unlock date (treat as far future or past depending on logic, here assume end)
              const dateA = parseDateString(a.unlockDate) || 9999999999999;
              const dateB = parseDateString(b.unlockDate) || 9999999999999;
              return dateA - dateB;
          }
          return 0;
      });
  }, [letters, sortOrder]);

  const totalLetters = sortedLetters.length;

  const getSortLabel = (order: SortOrder) => {
      switch(order) {
          case 'created_desc': return '建立日期 (新→舊)';
          case 'created_asc': return '建立日期 (舊→新)';
          case 'unlock_asc': return '解鎖日期 (近→遠)';
      }
  };

  const revealLetter = (id: string) => {
      setRevealedIds(prev => new Set(prev).add(id));
  };

  return (
    <PageLayout activeScreen={Screen.Archive} onNavigate={onNavigate} user={user}>
      <div className="relative min-h-full flex flex-col pb-24 font-display" onClick={() => isMenuOpen && setIsMenuOpen(false)}>
        {/* Header */}
        <header className="sticky top-0 z-20 bg-background-dark/95 backdrop-blur-xl border-b border-subtle-dark/50 transition-all duration-300">
            <div className="px-5 md:px-8 py-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-white tracking-wide">成長軌跡</h1>
                    <span className="text-slate-600 text-xl font-light pb-0.5">|</span>
                    <div className="flex items-center gap-1.5 w-fit bg-subtle-dark/50 px-3 py-1 rounded-full border border-white/5">
                        <Icon name="history_edu" className="text-sm text-primary" filled />
                        <span className="text-xs font-medium text-slate-300">已寫下 {totalLetters} 封信</span>
                    </div>
                </div>
                
                <div className="relative">
                    <button 
                        id="ob-archive-sort-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsMenuOpen(!isMenuOpen);
                        }}
                        className={`transition-colors p-2 rounded-full ${isMenuOpen ? 'text-white bg-white/10' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Icon name="sort" className="text-2xl" />
                    </button>

                    {/* Sort Dropdown */}
                    {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-card-dark border border-white/10 rounded-xl shadow-2xl z-50 animate-fade-in overflow-hidden origin-top-right">
                             <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-white/5 bg-subtle-dark/30">
                                 排序方式
                             </div>
                             <div className="p-1">
                                {(['created_desc', 'created_asc', 'unlock_asc'] as SortOrder[]).map((order) => (
                                    <button
                                        key={order}
                                        onClick={() => setSortOrder(order)}
                                        className={`w-full flex items-center justify-between px-3 py-2.5 text-sm rounded-lg transition-colors ${sortOrder === order ? 'bg-primary/10 text-primary font-medium' : 'text-slate-300 hover:bg-white/5'}`}
                                    >
                                        <span>{getSortLabel(order)}</span>
                                        {sortOrder === order && <Icon name="check" className="text-sm" />}
                                    </button>
                                ))}
                             </div>
                        </div>
                    )}
                </div>
            </div>
        </header>

        {/* Timeline Content */}
        <div id="ob-archive-timeline" className="flex-1 px-5 md:px-12 py-8 max-w-4xl mx-auto w-full">
            <div className="relative flex flex-col">
                {/* Vertical Line Container */}
                <div className="absolute left-[19px] top-4 bottom-4 w-px bg-gradient-to-b from-transparent via-slate-700 to-transparent z-0"></div>

                {sortedLetters.map((letter, index) => {
                    // Handle Deleted State First
                    if (letter.isDeleted) {
                        return (
                            <div key={letter.id} className="relative flex gap-5 mb-8 last:mb-0 group z-10 animate-fade-in-up">
                                <div className="flex flex-col items-center pt-1 shrink-0 w-10">
                                    <div className="w-10 h-10 rounded-full bg-background-dark border-2 border-slate-800 flex items-center justify-center z-10">
                                        <Icon name="delete_outline" className="text-slate-600 text-lg" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="bg-card-dark/20 rounded-xl p-4 border border-dashed border-slate-800">
                                        <p className="text-sm text-slate-500 italic flex items-center gap-2">
                                            <Icon name="block" className="text-[16px]" />
                                            信件已刪除
                                        </p>
                                        <p className="text-xs text-slate-600 mt-2 ml-6">
                                            {letter.dateCreated} 的紀錄
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    }

                    // Determine Timeline Visual Style
                    // Logic: 'ready' (unlocked) = hero/past, 'locked/future' = future style
                    let timelineType: 'past' | 'hero' | 'future' = 'future';
                    
                    if (letter.status === 'ready') {
                         // Simple logic for visual variety: First ready letter in list gets Hero style
                         // In a real app, maybe the "Today's Unlock" gets hero
                         timelineType = index === 0 && sortOrder !== 'created_asc' ? 'hero' : 'past';
                    } else {
                        timelineType = 'future';
                    }

                    // Archived Mask Logic
                    const isArchivedAndHidden = letter.isArchived && !revealedIds.has(letter.id);
                    // Matches the rounded class of the cards
                    const cardRadiusClass = timelineType === 'hero' ? 'rounded-2xl' : 'rounded-xl';

                    return (
                    <div 
                        key={letter.id} 
                        // ID for Onboarding targeting
                        id={isArchivedAndHidden ? `ob-archive-card-${letter.id}` : undefined}
                        className="relative flex gap-5 mb-8 last:mb-0 group z-10 animate-fade-in-up" 
                        style={{ animationDelay: `${Math.min(index * 100, 500)}ms` }}
                    >
                        {/* Timeline Icon Column */}
                        <div className="flex flex-col items-center pt-1 shrink-0 w-10">
                            {timelineType === 'past' && (
                            <div className="w-10 h-10 rounded-full bg-subtle-dark border-2 border-background-dark flex items-center justify-center z-10 shadow-md">
                                <Icon name="check" className="text-slate-400 text-xl" />
                            </div>
                            )}
                            
                            {timelineType === 'hero' && (
                            <div className="w-12 h-12 -ml-1 rounded-full bg-primary flex items-center justify-center z-10 shadow-[0_0_20px_rgba(94,141,131,0.5)] ring-4 ring-background-dark">
                                <Icon name="mark_email_unread" className="text-white text-2xl" filled />
                            </div>
                            )}
                            
                            {timelineType === 'future' && (
                            <div className="w-10 h-10 rounded-full bg-background-dark border-2 border-dashed border-slate-600 flex items-center justify-center z-10">
                                <Icon name="lock" className="text-slate-600 text-lg" />
                            </div>
                            )}
                        </div>

                        {/* Card Content Wrapper */}
                        <div className="flex-1 min-w-0 relative group/card">
                            {/* Archive Overlay Mask (Redesigned - Simplified) */}
                            {isArchivedAndHidden && (
                                <div className={`absolute inset-0 z-20 overflow-hidden ${cardRadiusClass} transition-all duration-500`}>
                                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity duration-500"></div>
                                    
                                    {/* Content Container */}
                                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                                        <div className="relative z-10 flex flex-col items-center gap-4 w-full">
                                            
                                            {/* Title | Icon Archived - Single Row */}
                                            <div className="flex items-center justify-center w-full gap-3 px-2">
                                                <h3 className="text-white font-bold text-lg leading-tight truncate max-w-[180px] sm:max-w-[240px]">
                                                    {letter.title}
                                                </h3>
                                                <span className="text-slate-600 text-lg font-light pb-0.5">|</span>
                                                <div className="flex items-center gap-1.5 text-slate-300 shrink-0">
                                                    <Icon name="inventory_2" className="text-[18px] text-primary/80" />
                                                    <span className="font-bold tracking-wider text-sm">已封存</span>
                                                </div>
                                            </div>

                                            <button 
                                                onClick={(e) => { e.stopPropagation(); revealLetter(letter.id); }}
                                                className="px-5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/30 text-xs text-white/90 font-medium transition-all duration-300 shadow-lg hover:shadow-white/5 active:scale-95 flex items-center gap-2 group/btn backdrop-blur-sm"
                                            >
                                                <span>點擊查看內容</span>
                                                <Icon name="visibility" className="text-[14px] opacity-70 group-hover/btn:opacity-100 transition-opacity" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Cards (Blurred if hidden) */}
                            <div className={isArchivedAndHidden ? 'blur-[4px] opacity-60 transition-all duration-500 pointer-events-none' : 'transition-all duration-500'}>
                                {/* Hero Card */}
                                {timelineType === 'hero' && (
                                    <div className="relative bg-card-dark rounded-2xl p-5 border-l-4 border-primary shadow-lg shadow-black/20 overflow-hidden hover:scale-[1.01] transition-transform">
                                    <div className="absolute top-0 right-0 p-3 opacity-10">
                                        <Icon name="drafts" className="text-6xl text-primary" />
                                    </div>
                                    
                                    <div className="relative z-10">
                                        <div className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary mb-2">
                                            可開啟
                                        </div>
                                        <h3 className="text-xl font-bold text-white mb-1">{letter.title}</h3>
                                        <p className="text-xs text-primary mb-4 font-medium">建立於：{letter.dateCreated}</p>
                                        
                                        <div className="pl-3 border-l-2 border-slate-600/50 mb-5">
                                            <p className="text-slate-300 text-sm italic leading-relaxed line-clamp-2">
                                                「{letter.preview}」
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between mt-2">
                                            <div className="flex items-center text-xs text-slate-500 gap-1.5">
                                                <Icon name="hourglass_bottom" className="text-sm" />
                                                <span>今日解鎖</span>
                                            </div>
                                            <button 
                                                onClick={() => onOpenLetter(letter)}
                                                className="flex items-center gap-2 bg-primary hover:bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-primary/20 transition-all active:scale-95"
                                            >
                                                <Icon name="lock_open" className="text-lg" />
                                                開啟信件
                                            </button>
                                        </div>
                                    </div>
                                    </div>
                                )}

                                {/* Past Card */}
                                {timelineType === 'past' && (
                                    <div 
                                        onClick={() => onOpenLetter(letter)}
                                        className="bg-card-dark rounded-xl p-4 border border-white/5 shadow-sm opacity-80 hover:opacity-100 transition-opacity cursor-pointer hover:border-white/10"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-base font-bold text-slate-200">{letter.title}</h3>
                                            <span className="text-[10px] bg-slate-700/50 text-slate-400 px-1.5 py-0.5 rounded">已讀</span>
                                        </div>
                                        <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed mb-3">
                                            {letter.preview}
                                        </p>
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <Icon name="calendar_today" className="text-[14px]" />
                                                <span>建立於：{letter.dateCreated}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <Icon name="event_available" className="text-[14px]" />
                                                <span>解鎖於：{letter.unlockDate || '已解鎖'}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Future Card */}
                                {timelineType === 'future' && (
                                    <div className="bg-card-dark/40 rounded-xl p-4 border border-dashed border-slate-700/50 shadow-none">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-base font-semibold text-slate-400">{letter.title}</h3>
                                            <span className="text-[10px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded">計畫中</span>
                                        </div>
                                        <div className="h-1 w-20 bg-slate-800 rounded-full mb-3"></div>
                                        <p className="text-sm text-slate-600 italic mb-4">
                                            內容隱藏，直到解鎖日期。
                                        </p>
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2 text-xs text-slate-600">
                                                <Icon name="calendar_today" className="text-[14px]" />
                                                <span>建立於：{letter.dateCreated}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                                <Icon name="schedule" className="text-[14px]" />
                                                <span>解鎖於：{letter.unlockDate || '待定'}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    );
                })}
            </div>
            
            {/* End of timeline indicator */}
            <div className="flex justify-center mt-4">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
            </div>
        </div>
      </div>
    </PageLayout>
  );
};