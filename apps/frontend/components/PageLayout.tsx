import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Screen, User } from '../types';
import { Icon } from './Icon';

interface PageLayoutProps {
  children: React.ReactNode;
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
  user: User | null;
  fab?: React.ReactNode;
  showMobileNav?: boolean;
}

const MIN_SIDEBAR_WIDTH = 200; // Increased from 160 to prevent text overlap
const MAX_SIDEBAR_WIDTH = 480;
const COLLAPSED_WIDTH = 80;

export const PageLayout: React.FC<PageLayoutProps> = ({ 
  children, activeScreen, onNavigate, user, fab, showMobileNav = true 
}) => {
  // Initialize state from localStorage to persist settings across navigation/reloads
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    if (typeof window === 'undefined') return 288;
    const saved = localStorage.getItem('fm_sidebar_width');
    return saved ? Math.max(parseInt(saved, 10), MIN_SIDEBAR_WIDTH) : 288;
  });
  
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('fm_sidebar_collapsed');
    return saved === 'true';
  });

  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // --- Persistence Effects ---
  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('fm_sidebar_width', sidebarWidth.toString());
  }, [sidebarWidth]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('fm_sidebar_collapsed', isCollapsed.toString());
  }, [isCollapsed]);

  // --- Resizing Logic ---
  const startResizing = useCallback((mouseDownEvent: React.MouseEvent) => {
    mouseDownEvent.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);

  const resize = useCallback(
    (mouseMoveEvent: MouseEvent) => {
      if (isResizing && sidebarRef.current) {
        const newWidth = mouseMoveEvent.clientX;
        if (newWidth >= MIN_SIDEBAR_WIDTH && newWidth <= MAX_SIDEBAR_WIDTH) {
          setSidebarWidth(newWidth);
        }
      }
    },
    [isResizing]
  );

  useEffect(() => {
    window.addEventListener("mousemove", resize);
    window.addEventListener("mouseup", stopResizing);
    return () => {
      window.removeEventListener("mousemove", resize);
      window.removeEventListener("mouseup", stopResizing);
    };
  }, [resize, stopResizing]);

  // --- Toggle Collapse ---
  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const NavItem = ({ screen, icon, label, id }: { screen: Screen, icon: string, label: string, id?: string }) => {
    const isActive = activeScreen === screen;
    return (
      <button 
        id={id}
        onClick={() => onNavigate(screen)}
        className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0 gap-0' : 'justify-start px-4 gap-4'} py-3.5 rounded-xl transition-all duration-200 group relative ${isActive ? 'bg-primary/10 text-primary' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
        title={isCollapsed ? label : undefined}
      >
        <Icon name={icon} className="text-2xl shrink-0" filled={isActive} />
        
        {/* Label Text */}
        <span className={`font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ${isCollapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'}`}>
            {label}
        </span>
      </button>
    );
  };

  const MobileNavItem = ({ screen, icon, label, id }: { screen: Screen, icon: string, label: string, id?: string }) => {
     const isActive = activeScreen === screen;
     return (
        <button 
            id={id}
            onClick={() => onNavigate(screen)}
            className={`flex flex-col items-center justify-center gap-1 transition-colors ${isActive ? 'text-primary' : 'text-gray-400 hover:text-white'}`}
        >
            <Icon name={icon} className="text-[24px]" filled={isActive} />
            <span className="text-xs font-medium">{label}</span>
        </button>
     );
  };

  return (
    <div className={`flex h-screen bg-background-dark text-white overflow-hidden ${isResizing ? 'cursor-col-resize select-none' : ''}`}>
      
      {/* Desktop Sidebar (md+) */}
      <aside 
        id="ob-sidebar"
        ref={sidebarRef}
        className="hidden md:flex flex-col border-r border-white/5 bg-card-dark h-full z-40 shrink-0 relative shadow-2xl"
        style={{ 
            width: isCollapsed ? COLLAPSED_WIDTH : sidebarWidth,
            transition: isResizing ? 'none' : 'width 300ms cubic-bezier(0.4, 0, 0.2, 1)' 
        }}
      >
         {/* Sidebar Header (Logo + Toggle) */}
         <div className={`flex items-center h-[85.5px] transition-all border-b border-white/5 relative ${isCollapsed ? 'justify-center' : 'justify-between pl-6 pr-2'}`}>
            {/* Logo - Clickable */}
            <button 
                onClick={() => onNavigate(Screen.Inbox)}
                className={`flex items-center gap-3 overflow-hidden transition-all duration-300 min-w-0 ${isCollapsed ? 'w-0 opacity-0 absolute pointer-events-none' : 'w-auto opacity-100'}`}
            >
                <div className="w-8 h-8 bg-primary/20 text-primary rounded-lg flex items-center justify-center shrink-0">
                    <Icon name="hourglass_empty" className="text-lg" />
                </div>
                <span className="text-lg font-display font-bold tracking-wide text-white whitespace-nowrap truncate">FutureMail</span>
            </button>

             {/* Toggle Button - Optimized for clarity */}
             <button 
                onClick={toggleCollapse}
                className={`p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors flex items-center justify-center shrink-0 ${isCollapsed ? 'w-10 h-10 bg-white/5' : ''}`}
                title={isCollapsed ? "展開側邊欄" : "收起側邊欄"}
             >
                <Icon name={isCollapsed ? "menu" : "chevron_left"} className="text-2xl" />
             </button>
         </div>
         
         {/* Navigation */}
         <nav className="flex-1 px-3 space-y-2 mt-6 overflow-y-auto no-scrollbar">
            <NavItem screen={Screen.Inbox} icon="mail" label="收件匣" />
            <NavItem screen={Screen.Drafts} icon="drafts" label="草稿" />
            <NavItem screen={Screen.Archive} icon="schedule" label="時光機" id="ob-nav-archive-desktop" />
         </nav>
         
         {/* User Profile */}
         <div className="p-3 border-t border-white/5 overflow-hidden mt-auto">
             {user ? (
                 <button 
                     onClick={() => onNavigate(Screen.UserCenter)}
                     className={`w-full flex items-center px-3 py-3 rounded-xl transition-all duration-200 hover:bg-white/5 group text-left ${isCollapsed ? 'justify-center gap-0' : 'gap-3'}`}
                     title="前往會員中心"
                 >
                     <div className="relative shrink-0">
                         <img src={user.avatarUrl} className="w-10 h-10 rounded-full object-cover ring-2 ring-transparent group-hover:ring-primary/50 transition-all" alt="" />
                         <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-card-dark rounded-full flex items-center justify-center">
                            <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                         </div>
                     </div>
                     
                     <div className={`flex-1 min-w-0 transition-all duration-300 flex flex-col ${isCollapsed ? 'w-0 opacity-0 hidden' : 'w-auto opacity-100'}`}>
                         <p className="text-sm font-bold truncate text-white group-hover:text-primary transition-colors">{user.name}</p>
                         <p className="text-xs text-slate-500 truncate">設定與帳號</p>
                     </div>
                     
                     {!isCollapsed && (
                         <Icon name="settings" className="text-slate-600 group-hover:text-slate-400 transition-colors text-lg" />
                     )}
                 </button>
             ) : (
                 <button onClick={() => onNavigate(Screen.UserCenter)} className="w-full py-3 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors whitespace-nowrap overflow-hidden flex items-center justify-center gap-2">
                     <Icon name="person" className="text-lg" />
                     {!isCollapsed && <span>登入 / 註冊</span>}
                 </button>
             )}
         </div>

         {/* Resize Handle - Only visible when not collapsed */}
         {!isCollapsed && (
            <div
                className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-primary/50 transition-colors z-50 opacity-0 hover:opacity-100"
                onMouseDown={startResizing}
            ></div>
         )}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative w-full min-w-0 h-full overflow-y-auto">
          <div className="w-full h-full pb-20 md:pb-0">
              {children}
          </div>
      </main>

      {/* Mobile Bottom Nav (md hidden) */}
      <nav 
        id="ob-mobile-nav"
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card-dark border-t border-subtle-dark pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ${showMobileNav ? 'translate-y-0' : 'translate-y-full'}`}
      >
        <div className="grid grid-cols-4 h-16">
            <MobileNavItem screen={Screen.Inbox} icon="mail" label="收件匣" />
            <MobileNavItem screen={Screen.Drafts} icon="drafts" label="草稿" />
            <MobileNavItem screen={Screen.Archive} icon="schedule" label="時光機" id="ob-nav-archive-mobile" />
            <MobileNavItem screen={Screen.UserCenter} icon="person" label="會員" />
        </div>
      </nav>

      {/* FAB Handling */}
      {fab}
    </div>
  );
};
