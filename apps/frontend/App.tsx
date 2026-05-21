'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Screen, Letter, User, LetterType } from './types';
import { LandingScreen } from './components/LandingScreen';
import { InboxScreen } from './components/InboxScreen';
import { DraftsScreen } from './components/DraftsScreen';
import { ArchiveScreen } from './components/ArchiveScreen';
import { ComposeScreen } from './components/ComposeScreen';
import { LetterTypeSelectionScreen } from './components/LetterTypeSelectionScreen'; // Import
import { LockSettingsScreen } from './components/LockSettingsScreen';
import { LetterDetailScreen } from './components/LetterDetailScreen';
import { UserCenterScreen } from './components/UserCenterScreen';
import { ArchivedManagementScreen } from './components/ArchivedManagementScreen';
import { AccountSettingsScreen } from './components/AccountSettingsScreen';
import { NotificationSettingsScreen } from './components/NotificationSettingsScreen';
import { PrivacySettingsScreen } from './components/PrivacySettingsScreen';
import { HelpScreen } from './components/HelpScreen';
import { AboutScreen } from './components/AboutScreen';
import { UnsealRitualScreen } from './components/UnsealRitualScreen';
import { OnboardingOverlay, Step } from './components/OnboardingOverlay';
import { Toast } from './components/Toast';
import { Icon } from './components/Icon';
import {
  AuthMode,
  AuthPayload,
  authenticate,
  clearToken,
  createLetter,
  fetchCurrentSession,
  mergeUserStats,
} from './lib/api';

// --- Onboarding Steps Definitions ---

const INBOX_STEPS: Step[] = [
  {
    id: 'welcome',
    title: '歡迎來到未來信箱',
    description: '寄一封信給未來的自己，封存此刻的珍貴感受。讓我們花一分鐘了解如何使用。',
    targetPosition: {
      top: '50%', left: '50%', width: '0px', height: '0px',
      borderRadius: '50%', boxShadow: '0 0 0 9999px rgba(23, 27, 26, 0.85)',
    },
    showNextButton: true
  },
  {
    id: 'compose',
    targetId: 'ob-inbox-fab', // Dynamic targeting
    forceRelativePosition: false, // Don't force relative on the fixed FAB
    tooltipPlacement: 'top', // Changed to top for better mobile compatibility
    title: '撰寫時光膠囊',
    description: '點擊此按鈕寫下你的第一封信。你可以設定在未來的某一天，或達成某個目標時解鎖。',
    showNextButton: true
  },
  {
    id: 'archive',
    targetIds: ['ob-nav-archive-desktop', 'ob-nav-archive-mobile'], // Responsive targeting
    elevatedIds: ['ob-sidebar', 'ob-mobile-nav'], // Elevate parent containers to fix stacking context issues
    tooltipPlacement: 'top', // On desktop this might be odd if we dont auto-flip. But OnboardingOverlay now auto-flips 'right' to 'left'. 'top' is generally safe.
    title: '前往時光機',
    description: '所有寄出的信件都會存放在這裡。用時間軸的方式回顧你的成長軌跡。',
    showNextButton: true
  },
  {
    id: 'edit_btn',
    targetId: 'ob-edit-btn',
    tooltipPlacement: 'bottom',
    title: '編輯模式',
    description: '點擊這裡可以進入編輯模式，選取多封信件進行封存或管理。',
  }
];

const COMPOSE_STEPS: Step[] = [
  {
    id: 'write_area',
    targetId: 'ob-compose-area', // Dynamic targeting
    tooltipPlacement: 'center', 
    title: '盡情書寫',
    description: '這裡是你的私密空間。寫下現在的心情、對未來的期許，或是記錄當下的生活點滴。',
  },
  {
    id: 'lock_btn',
    targetId: 'ob-compose-next', // Dynamic targeting
    tooltipPlacement: 'top',
    title: '設定封存',
    description: '寫完後，點擊這裡進入下一步。你將設定這封信的「解鎖時間」或「解鎖條件」。',
  }
];

const LOCK_SETTINGS_STEPS: Step[] = [
  {
    id: 'lock_type',
    targetId: 'ob-lock-type', // Dynamic targeting
    tooltipPlacement: 'bottom',
    title: '設定解鎖條件',
    description: '根據您選擇的信件類型，設定相對應的日期或條件。',
  }
];

const ARCHIVE_STEPS: Step[] = [
  {
    id: 'timeline',
    // No targetId = Manual positioning
    targetPosition: {
        top: '50%', left: '50%', width: '0px', height: '0px',
        boxShadow: '0 0 0 9999px rgba(23, 27, 26, 0.85)', // Darken screen
    },
    tooltipPosition: {
        top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        width: '280px', maxWidth: '90vw'
    },
    title: '時光軌跡',
    description: '這裡是你的個人歷史博物館。未解鎖的信件會標示為「計畫中」，已解鎖的信件則隨時可以回味。',
  },
  {
    id: 'archived_letter',
    targetId: 'ob-archive-card-6', // Targeting the specific archived letter in mock data
    tooltipPlacement: 'top',
    title: '已封存的信件',
    description: '您在收件匣封存的信件會以霧面樣式保存在此。點擊「查看」按鈕即可暫時揭示內容。',
    showNextButton: true,
  },
  {
    id: 'sort_filter',
    targetId: 'ob-archive-sort-btn',
    tooltipPlacement: 'bottom',
    title: '排序功能',
    description: '你可以隨時切換排序方式，依據建立時間或解鎖日期的遠近來檢視你的時光膠囊。',
    showNextButton: true,
  }
];

// Replaced Back Button Step with Swipe Gesture Step for Mobile
const SWIPE_BACK_STEP_DEF: Step = {
    id: 'swipe_back',
    variant: 'swipe-gesture', // Updated to use the new full-screen gesture variant
    title: '滑動返回',
    description: '在螢幕左側邊緣向右滑動，即可返回上一頁。',
};

// Back Button Step for Tablet/Desktop
const BACK_BUTTON_STEP_DEF: Step = {
    id: 'back_btn_guide',
    targetId: 'ob-back-btn',
    tooltipPlacement: 'bottom',
    title: '返回上一頁',
    description: '點擊左上角的返回按鈕，即可回到上一頁。',
};

// --- Mock Data ---

const INITIAL_LETTERS: Letter[] = [
  // Past / Read
  {
    id: '5',
    title: '給年輕的自己',
    dateCreated: '2022年12月25日',
    unlockDate: '2023年1月10日',
    preview: '還記得那種不確定的感覺嗎？都會過去的。2022年的冬天教會了我們韌性...',
    content: '還記得那種不確定的感覺嗎？都會過去的。2022年的冬天教會了我們韌性，而現在的你已經變得更加強大。',
    status: 'ready',
    isLocked: false,
    imageUrl: 'https://images.unsplash.com/photo-1476900543704-4312b78632f8?q=80&w=2874&auto=format&fit=crop',
    type: 'time_capsule'
  },
  {
    id: '6',
    title: '冬日反思',
    dateCreated: '2023年11月01日',
    unlockDate: '2023年12月01日',
    preview: '今年的雪下得很大，但這份寧靜是必要的。希望你還在享受咖啡...',
    content: '今年的雪下得很大，但這份寧靜是必要的。希望你還在享受咖啡的香氣。',
    status: 'ready',
    isLocked: false,
    isArchived: true,
    type: 'support'
  },
  // Current / Hero
  {
    id: '1',
    title: '生日祝福',
    dateCreated: '2023年1月 (你)',
    preview: '當你覺得今年好像一事無成時，請打開這封信...',
    content: `親愛的未來自己：\n\n希望你在讀這封信時，內心是平靜的。\n今天是個艱難的日子，但我想記下此刻的感受，好讓你記得自己走了多遠。\n\n當你覺得今年好像一事無成時，請打開這封信。其實你已經做得很好了。`,
    status: 'new_arrival', 
    isLocked: false,
    imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?q=80&w=2670&auto=format&fit=crop',
    type: 'support'
  },
  // New Ready Letters
  {
    id: '7',
    title: '隨筆：關於勇氣',
    dateCreated: '2023年4月10日',
    preview: '今天做了一個艱難的決定，但我知道這是對的...',
    content: '今天做了一個艱難的決定，但我知道這是對的。勇氣不是不害怕，而是即使害怕也要前行。',
    status: 'ready',
    isLocked: false,
    unlockDate: '2023年5月10日',
    type: 'growth'
  },
  {
    id: '8',
    title: '週末的咖啡店',
    dateCreated: '2023年5月20日',
    preview: '這家店的拿鐵很好喝，希望能再來...',
    content: '這家店的拿鐵很好喝，希望能再來。下次記得點肉桂捲。',
    status: 'ready',
    isLocked: false,
    imageUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=2574&auto=format&fit=crop',
    unlockDate: '2023年5月21日',
    type: 'time_capsule'
  },
  // Future
  {
    id: '2',
    title: '別忘了這份感覺',
    dateCreated: '2024年11月15日',
    preview: '這是一段測試文字。',
    content: '',
    status: 'future',
    isLocked: true,
    unlockDate: '2025年11月15日',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=2070&auto=format&fit=crop',
    type: 'time_capsule'
  },
  {
    id: '3',
    title: '寫給30歲的你',
    dateCreated: '2023年8月20日',
    preview: '內容隱藏，直到解鎖日期。',
    content: '',
    status: 'locked',
    isLocked: true,
    unlockDate: '2028年8月20日',
    type: 'growth'
  },
  {
    id: 'draft-1',
    title: '未完成的時光膠囊',
    dateCreated: '2023年 10月 20日',
    preview: '我還在思考要說什麼，這是一個草稿。有些回憶太珍貴...',
    content: '我還在思考要說什麼，這是一個草稿。有些回憶太珍貴，我需要更多時間來整理思緒。',
    status: 'draft',
    isLocked: false,
    type: 'time_capsule'
  }
];

const MOCK_USER: User = {
  id: 'u1',
  name: 'Alex Chen',
  email: 'alex.chen@example.com',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=2080&auto=format&fit=crop',
  memberSince: '2022年',
  stats: {
    sent: 14,
    received: 7,
    locked: 3
  }
};

const isUnsealDemoEnabled =
  process.env.NEXT_PUBLIC_ENABLE_UNSEAL_DEMO === 'true' ||
  (process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_ENABLE_UNSEAL_DEMO !== 'false');

type TutorialKey = 'inbox' | 'compose' | 'lockSettings' | 'archive' | 'swipeBack';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.Landing);
  const [previousScreen, setPreviousScreen] = useState<Screen>(Screen.Inbox);
  
  const [letters, setLetters] = useState<Letter[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<Letter | null>(null);
  
  const [editingDraft, setEditingDraft] = useState<Letter | undefined>(undefined);
  const [tempDraft, setTempDraft] = useState<Partial<Letter> | null>(null);
  
  const [user, setUser] = useState<User | null>(null);
  const [isBootstrappingSession, setIsBootstrappingSession] = useState(true);
  
  // Track window width for responsive tutorials
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchCurrentSession()
      .then((session) => {
        if (!isMounted || !session) return;
        setLetters(session.letters);
        setUser(session.user);
      })
      .catch(() => {
        clearToken();
        if (isMounted) {
          setLetters([]);
          setUser(null);
        }
      })
      .finally(() => {
        if (isMounted) setIsBootstrappingSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // --- Toast State ---
  const [toast, setToast] = useState<{ message: string; subMessage?: string; isVisible: boolean; icon?: string; action?: { label: string; onClick: () => void } }>({
    message: '',
    isVisible: false
  });
  const [infoModal, setInfoModal] = useState<{ title: string; message: string; icon?: string } | null>(null);

  const showToast = (message: string, subMessage?: string, icon?: string, action?: { label: string; onClick: () => void }) => {
    setToast({ message, subMessage, isVisible: true, icon, action });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // --- Multi-page Onboarding State ---
  // Lazy initialization to prevent race conditions with localStorage
  const [tutorialsSeen, setTutorialsSeen] = useState<Record<TutorialKey, boolean>>(() => {
    if (typeof window === 'undefined') {
      return {
        inbox: false,
        compose: false,
        lockSettings: false,
        archive: false,
        swipeBack: false,
      };
    }

    return {
      inbox: !!localStorage.getItem('fm_ob_inbox'),
      compose: !!localStorage.getItem('fm_ob_compose'),
      lockSettings: !!localStorage.getItem('fm_ob_lock'),
      archive: !!localStorage.getItem('fm_ob_archive'),
      swipeBack: !!localStorage.getItem('fm_ob_swipe_back'),
    };
  });
  
  // Track step progress to support resuming tours (e.g. Inbox -> Compose -> Inbox)
  const [tutorialProgress, setTutorialProgress] = useState<Record<string, number>>({});

  const markTutorialSeen = (keys: TutorialKey[]) => {
    // Map internal key to storage key
    const storageKeyMap: Record<TutorialKey, string> = {
      inbox: 'fm_ob_inbox',
      compose: 'fm_ob_compose',
      lockSettings: 'fm_ob_lock',
      archive: 'fm_ob_archive',
      swipeBack: 'fm_ob_swipe_back',
    };
    
    const newSeenState = { ...tutorialsSeen };
    
    keys.forEach(key => {
        localStorage.setItem(storageKeyMap[key], 'true');
        newSeenState[key] = true;
    });

    setTutorialsSeen(newSeenState);
  };
  
  const handleResetTutorials = () => {
      localStorage.removeItem('fm_ob_inbox');
      localStorage.removeItem('fm_ob_compose');
      localStorage.removeItem('fm_ob_lock');
      localStorage.removeItem('fm_ob_archive');
      localStorage.removeItem('fm_ob_swipe_back');
      setTutorialsSeen({
          inbox: false,
          compose: false,
          lockSettings: false,
          archive: false,
          swipeBack: false
      });
      showToast("導覽已重置", "請回到首頁重新體驗功能教學。", "restart_alt");
  };

  // --- Determine current active tutorial (Memoized to prevent flickering) ---
  const activeTutorial = useMemo(() => {
    
    // Check for mobile width (Tailwind md breakpoint is 768px)
    const isMobile = windowWidth < 768;
    const needsBackNavGuide = !tutorialsSeen.swipeBack;
    
    let key: TutorialKey | null = null;
    let steps: Step[] = [];
    let markKeys: TutorialKey[] = [];

    if (currentScreen === Screen.Inbox && !tutorialsSeen.inbox) {
        key = 'inbox';
        steps = INBOX_STEPS;
        markKeys = ['inbox'];
    } 
    else if (currentScreen === Screen.Compose && !tutorialsSeen.compose) {
        key = 'compose';
        let navStep: Step | null = null;
        if (needsBackNavGuide) {
            navStep = isMobile ? SWIPE_BACK_STEP_DEF : BACK_BUTTON_STEP_DEF;
        }
        steps = navStep ? [navStep, ...COMPOSE_STEPS] : COMPOSE_STEPS;
        markKeys = navStep ? ['compose', 'swipeBack'] : ['compose'];
    }
    else if (currentScreen === Screen.LockSettings && !tutorialsSeen.lockSettings) {
        key = 'lockSettings';
        let navStep: Step | null = null;
        if (needsBackNavGuide) {
            navStep = isMobile ? SWIPE_BACK_STEP_DEF : BACK_BUTTON_STEP_DEF;
        }
        steps = navStep ? [navStep, ...LOCK_SETTINGS_STEPS] : LOCK_SETTINGS_STEPS;
        markKeys = navStep ? ['lockSettings', 'swipeBack'] : ['lockSettings'];
    }
    else if (currentScreen === Screen.Archive && !tutorialsSeen.archive) {
        key = 'archive';
        steps = ARCHIVE_STEPS;
        markKeys = ['archive'];
    }
    
    // Standalone Swipe Back / Back Button Tutorial
    if (!key && needsBackNavGuide) {
        const swipeBackRelevantScreens = [
            Screen.Compose, 
            Screen.LetterDetail, 
            Screen.ArchivedManagement, 
            Screen.LockSettings, 
            Screen.AccountSettings,
            Screen.NotificationSettings,
            Screen.PrivacySettings,
            Screen.Help,
            Screen.About
        ];
        
        if (swipeBackRelevantScreens.includes(currentScreen)) {
            key = 'swipeBack';
            steps = isMobile ? [SWIPE_BACK_STEP_DEF] : [BACK_BUTTON_STEP_DEF];
            markKeys = ['swipeBack'];
        }
    }

    if (key) {
        return { key, steps, markKeys };
    }
    return null;

  }, [currentScreen, tutorialsSeen, windowWidth]);

  const handleEnterApp = () => {
     setCurrentScreen(user ? Screen.Inbox : Screen.UserCenter);
  };

  // Memoize handleOpenLetter to ensure stable reference for the effect closure
  const handleOpenLetter = useCallback((letter: Letter, fromScreen: Screen = Screen.Inbox) => {
    setSelectedLetter(letter);
    
    if (letter.status === 'new_arrival') {
        setCurrentScreen(Screen.UnsealRitual);
    } else {
        setPreviousScreen(fromScreen);
        setCurrentScreen(Screen.LetterDetail);
    }
  }, []);

  // Ensure toast is hidden if a tutorial starts (Double assurance)
  useEffect(() => {
    if (activeTutorial) {
      setToast(prev => ({ ...prev, isVisible: false }));
    }
  }, [activeTutorial]);

  // Logic to trigger New Arrival Toast ONLY when Inbox Tutorial is done AND user hasn't seen it yet
  useEffect(() => {
      // 0. Check if any tutorial is active. If so, don't show toast.
      if (activeTutorial) return;

      // 1. Check if Inbox tutorial is finished
      if (!tutorialsSeen.inbox) return;

      // 2. Check if a 'new_arrival' letter exists
      const hasNewArrival = letters.some(l => l.status === 'new_arrival');
      if (!hasNewArrival) return;

      // 3. Check preferences & session simulation state
      const isPushUnlockEnabled = localStorage.getItem('fm_notify_push_unlock') !== 'false';
      const hasSeenSimulation = sessionStorage.getItem('fm_sim_unlock_shown');

      if (isPushUnlockEnabled && !hasSeenSimulation) {
          // Delay slightly to let UI settle
          const timer = setTimeout(() => {
              showToast(
                  "時光膠囊已解鎖", 
                  "您於 2020年10月12日 寫下的信件「給未來的自己」現在可以閱讀了。",
                  "lock_open",
                  {
                      label: "立即查看",
                      onClick: () => {
                          // For mock purposes, if we click this, we want to find the New Arrival letter
                          const letter = letters.find(l => l.status === 'new_arrival');
                          if (letter) {
                              handleOpenLetter(letter, Screen.Inbox);
                              hideToast(); // Close toast immediately on action
                          }
                      }
                  }
              );
              sessionStorage.setItem('fm_sim_unlock_shown', 'true');
          }, 1500);
          return () => clearTimeout(timer);
      }
  }, [tutorialsSeen.inbox, letters, activeTutorial, handleOpenLetter]); // Added handleOpenLetter dependency

  const handleAuthenticate = async (mode: AuthMode, payload: AuthPayload) => {
    const session = await authenticate(mode, payload);
    setLetters(session.letters);
    setUser(session.user);
    setCurrentScreen(Screen.Inbox);
  };

  const handleLogout = () => {
    clearToken();
    setUser(null);
    setLetters([]);
    setCurrentScreen(Screen.Landing);
  };
  
  const handleUnsealComplete = () => {
      // Clear any lingering toast
      hideToast();

      if (!selectedLetter) return;
      
      // Update letter status to ready
      setLetters(prev => prev.map(l => l.id === selectedLetter.id ? { ...l, status: 'ready', isLocked: false } : l));
      setSelectedLetter(prev => prev ? { ...prev, status: 'ready', isLocked: false } : null);
      
      // Navigate to detail
      setPreviousScreen(Screen.Inbox);
      setCurrentScreen(Screen.LetterDetail);
  };

  const handleDemoUnseal = () => {
      const sourceLetter = letters.find(l =>
          !l.isArchived && l.isLocked && (l.status === 'locked' || l.status === 'future')
      );

      if (!sourceLetter) {
          setInfoModal({
              title: '目前沒有待解封信件',
              message: '請先建立一封未來信件，或等帳號中有尚未解封的信件後，再使用演示解封。',
              icon: 'lock_clock',
          });
          return;
      }

      hideToast();
      setPreviousScreen(Screen.Inbox);
      setSelectedLetter(sourceLetter);
      setCurrentScreen(Screen.UnsealRitual);
  };

  const handlePostponeLetter = (letterId: string, newDate: string) => {
    setLetters(prev => prev.map(l => 
        l.id === letterId 
        ? { 
            ...l, 
            unlockDate: newDate, 
            status: 'locked', // Re-lock the letter
            isLocked: true 
          } 
        : l
    ));
    setSelectedLetter(null);
    setCurrentScreen(Screen.Inbox);
  };

  const handleCompose = (fromScreen: Screen = Screen.Inbox) => {
    setEditingDraft(undefined);
    setTempDraft(null);
    setPreviousScreen(fromScreen); // Track where we came from (Inbox or Drafts)
    // New flow: Go to type selection first
    setCurrentScreen(Screen.LetterTypeSelection);
  };

  const handleLetterTypeSelected = (type: LetterType) => {
    // Start a new draft with this type
    setTempDraft({ type });
    setCurrentScreen(Screen.Compose);
  };
  
  const handleEditDraft = (letter: Letter) => {
    setEditingDraft(letter);
    setTempDraft(null);
    // Editing existing drafts goes directly to Compose, skipping selection
    setCurrentScreen(Screen.Compose);
  };

  const handleNavigate = (screen: Screen) => {
    const protectedScreens = [
      Screen.Inbox,
      Screen.Drafts,
      Screen.Archive,
      Screen.LetterTypeSelection,
      Screen.Compose,
      Screen.LockSettings,
      Screen.LetterDetail,
      Screen.ArchivedManagement,
      Screen.AccountSettings,
      Screen.NotificationSettings,
      Screen.PrivacySettings,
      Screen.Help,
      Screen.About,
      Screen.UnsealRitual,
    ];

    if (!user && protectedScreens.includes(screen)) {
      setCurrentScreen(Screen.UserCenter);
      return;
    }

    setCurrentScreen(screen);
  };
  
  const handleDeleteLetters = (ids: string[]) => {
    setLetters(prev => prev.filter(l => !ids.includes(l.id)));
  };

  const handleSoftDeleteLetter = (ids: string[]) => {
     setLetters(prev => prev.map(l => {
         if (ids.includes(l.id)) {
             return { ...l, isDeleted: true };
         }
         return l;
     }));
  };

  const handleArchiveLetter = (id: string) => {
    setLetters(prev => prev.map(l => {
        if (l.id === id) {
            return { ...l, isArchived: true };
        }
        return l;
    }));
  };

  const handleBatchArchive = (ids: string[]) => {
    setLetters(prev => prev.map(l => {
        if (ids.includes(l.id)) {
            return { ...l, isArchived: true };
        }
        return l;
    }));
  };

  const handleUpdateLetter = (id: string, updates: Partial<Letter>) => {
    setLetters(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    if (selectedLetter && selectedLetter.id === id) {
        setSelectedLetter(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const handleUpdateUser = (updates: Partial<User>) => {
      setUser(prev => prev ? { ...prev, ...updates } : null);
  };

  const handleTutorialStepChange = useCallback((step: number) => {
    if (!activeTutorial) return;
    setTutorialProgress(prev => ({ ...prev, [activeTutorial.key]: step }));
  }, [activeTutorial?.key]);

  const handleNextToLock = (draftData: Partial<Letter>) => {
    setTempDraft(prev => ({ ...prev, ...draftData }));
    setCurrentScreen(Screen.LockSettings);
  };

  const handleConfirmLock = async (lockData: { unlockDate?: string, unlockCondition?: string }) => {
    if (!user) {
      setCurrentScreen(Screen.UserCenter);
      return;
    }

    const finalDraftData = {
        ...(editingDraft || {}),
        ...tempDraft,
        unlockDate: lockData.unlockDate,
        unlockCondition: lockData.unlockCondition
    };
    
    // For legacy/simple display logic, if there's no date but there is a condition, put condition in unlockDate field if not handling strictly
    // But our types now support both. The InboxScreen/LetterDetailScreen might need update to show condition if date is missing.
    // For this update, we ensure 'unlockDate' gets the condition string if date is missing to maintain compatibility with existing display logic
    // OR we update display logic. Let's do the former for simplicity unless date exists.
    let displayUnlockDate = lockData.unlockDate;
    if (!displayUnlockDate && lockData.unlockCondition) {
        displayUnlockDate = lockData.unlockCondition;
    } else if (displayUnlockDate && lockData.unlockCondition) {
        // Growth/Support type: Display date, but store condition too
    }

    if (editingDraft && editingDraft.id) {
        const updatedLetters = letters.map(l => 
            l.id === editingDraft.id 
            ? { 
                ...l, 
                ...finalDraftData,
                unlockDate: displayUnlockDate, // Compatibility
                unlockCondition: lockData.unlockCondition,
                status: 'locked' as const, 
                isLocked: true 
              } 
            : l
        );
        setLetters(updatedLetters);
    } else {
        if (!lockData.unlockDate) {
          showToast('請選擇解鎖日期', '目前後端只支援以日期解鎖的信件。', 'error');
          return;
        }

        try {
          const newLetter = await createLetter({
              title: finalDraftData.title || '未命名信件',
              content: finalDraftData.content || '',
              deliverAt: lockData.unlockDate,
          });
          const nextLetters = [newLetter, ...letters];
          setLetters(nextLetters);
          setUser((currentUser) => currentUser ? mergeUserStats(currentUser, nextLetters) : currentUser);
          setEditingDraft(undefined);
          setTempDraft(null);
          setCurrentScreen(Screen.Inbox);
        } catch (error) {
          showToast('信件沒有儲存成功', error instanceof Error ? error.message : '請稍後再試。', 'error');
        }
        return;
    }
    
    setEditingDraft(undefined);
    setTempDraft(null);
    setCurrentScreen(Screen.Inbox);
  };


  if (isBootstrappingSession) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center text-white">
        <div className="w-8 h-8 border-2 border-white/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
        {renderScreen()}
        <Toast 
            message={toast.message} 
            subMessage={toast.subMessage}
            isVisible={toast.isVisible} 
            onClose={hideToast}
            icon={toast.icon}
            action={toast.action}
        />
        {activeTutorial && (
            <OnboardingOverlay 
                key={activeTutorial.key} 
                steps={activeTutorial.steps}
                onComplete={() => markTutorialSeen(activeTutorial.markKeys)} 
                onSkip={() => markTutorialSeen(activeTutorial.markKeys)} 
                initialStep={tutorialProgress[activeTutorial.key] || 0}
                onStepChange={handleTutorialStepChange}
            />
        )}
        {infoModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-fade-in">
                <button
                    type="button"
                    aria-label="關閉提示"
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={() => setInfoModal(null)}
                />
                <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-card-dark p-6 text-center shadow-2xl">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/20">
                        <Icon name={infoModal.icon || 'info'} className="text-3xl" />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-white">{infoModal.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-400">{infoModal.message}</p>
                    <button
                        type="button"
                        onClick={() => setInfoModal(null)}
                        className="mt-6 w-full rounded-xl bg-primary px-4 py-3 font-bold text-white shadow-lg shadow-primary/20 transition-colors hover:bg-teal-600"
                    >
                        知道了
                    </button>
                </div>
            </div>
        )}
    </>
  );

  function renderScreen() {
    switch (currentScreen) {
      case Screen.Landing:
        return <LandingScreen onEnter={handleEnterApp} />;
      case Screen.Inbox:
        return (
          <InboxScreen 
            letters={letters} 
            user={user}
            onOpenLetter={(l) => handleOpenLetter(l, Screen.Inbox)} 
            onCompose={() => handleCompose(Screen.Inbox)} 
            onNavigate={handleNavigate}
            onArchiveLetters={handleBatchArchive}
            onDemoUnseal={handleDemoUnseal}
            showDemoUnsealButton={isUnsealDemoEnabled}
          />
        );
      case Screen.Drafts:
        return (
          <DraftsScreen 
            letters={letters} 
            user={user}
            onEditDraft={handleEditDraft}
            onNavigate={handleNavigate}
            onCompose={() => handleCompose(Screen.Drafts)}
            onDelete={handleDeleteLetters}
          />
        );
      case Screen.Archive:
        return (
          <ArchiveScreen 
            letters={letters}
            user={user}
            onOpenLetter={(l) => handleOpenLetter(l, Screen.Archive)} 
            onNavigate={handleNavigate}
          />
        );
      case Screen.ArchivedManagement:
        return (
          <ArchivedManagementScreen 
            letters={letters}
            onBack={() => setCurrentScreen(Screen.UserCenter)}
            onDelete={handleSoftDeleteLetter}
            onOpenLetter={(l) => handleOpenLetter(l, Screen.ArchivedManagement)}
          />
        );
      case Screen.AccountSettings:
        return user ? (
            <AccountSettingsScreen 
                user={user}
                onBack={() => setCurrentScreen(Screen.UserCenter)}
                onUpdateUser={handleUpdateUser}
                onLogout={handleLogout}
            />
        ) : <LandingScreen onEnter={handleEnterApp} />;
      case Screen.NotificationSettings:
        return (
            <NotificationSettingsScreen 
                onBack={() => setCurrentScreen(Screen.UserCenter)}
                onTestNotification={() => showToast('測試通知', '這是即時解鎖通知的預覽效果。當信件解鎖時，您會收到類似的訊息。', 'lock_open')}
            />
        );
      case Screen.PrivacySettings:
        return (
            <PrivacySettingsScreen 
                onBack={() => setCurrentScreen(Screen.UserCenter)}
            />
        );
      case Screen.Help:
        return (
            <HelpScreen 
                onBack={() => setCurrentScreen(Screen.UserCenter)}
                onResetTutorials={handleResetTutorials}
            />
        );
      case Screen.About:
        return (
            <AboutScreen 
                onBack={() => setCurrentScreen(Screen.UserCenter)}
            />
        );
      case Screen.LetterTypeSelection:
        return (
          <LetterTypeSelectionScreen 
            onSelect={handleLetterTypeSelected}
            onBack={() => setCurrentScreen(previousScreen)}
          />
        );
      case Screen.Compose:
        return (
          <ComposeScreen 
            onBack={() => setCurrentScreen(editingDraft ? Screen.Drafts : Screen.LetterTypeSelection)}
            onNext={handleNextToLock}
            initialDraft={editingDraft || tempDraft as Letter}
            initialType={tempDraft?.type}
          />
        );
      case Screen.LockSettings:
        return (
          <LockSettingsScreen 
            onBack={() => setCurrentScreen(Screen.Compose)}
            onConfirm={handleConfirmLock}
            letterType={tempDraft?.type || editingDraft?.type || 'time_capsule'}
          />
        );
      case Screen.UnsealRitual:
        return selectedLetter ? (
            <UnsealRitualScreen 
                letter={selectedLetter}
                onComplete={handleUnsealComplete}
                onCancel={() => setCurrentScreen(Screen.Inbox)}
                onPostpone={(date) => handlePostponeLetter(selectedLetter.id, date)}
            />
        ) : null;
      case Screen.LetterDetail:
        return selectedLetter ? (
          <LetterDetailScreen 
            letter={selectedLetter} 
            onBack={() => setCurrentScreen(previousScreen)}
            onArchive={handleArchiveLetter}
            onDelete={handleDeleteLetters}
            onUpdate={handleUpdateLetter}
          />
        ) : null;
      case Screen.UserCenter:
        return (
          <UserCenterScreen 
            user={user}
            onAuthenticate={handleAuthenticate}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
            onUpdateUser={handleUpdateUser}
          />
        );
      default:
        return (
            <div className="min-h-screen bg-background-dark flex flex-col items-center justify-center text-white">
                <p>Coming Soon</p>
                <button onClick={() => setCurrentScreen(Screen.Inbox)} className="mt-4 text-primary">Back to Inbox</button>
            </div>
        );
    }
  }
};

export default App;
