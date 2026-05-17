
export enum Screen {
  Landing = 'landing',
  Inbox = 'inbox',
  Drafts = 'drafts',
  Archive = 'archive',
  UserCenter = 'user_center',
  LetterTypeSelection = 'letter_type_selection', // New Screen
  Compose = 'compose',
  LockSettings = 'lock_settings',
  LetterDetail = 'letter_detail',
  ArchivedManagement = 'archived_management',
  AccountSettings = 'account_settings',
  NotificationSettings = 'notification_settings',
  PrivacySettings = 'privacy_settings',
  Help = 'help',
  About = 'about',
  UnsealRitual = 'unseal_ritual'
}

export type LetterStatus = 'ready' | 'locked' | 'future' | 'draft' | 'new_arrival';

export type LetterType = 'growth' | 'life_event' | 'time_capsule' | 'support';

export interface Letter {
  id: string;
  title: string;
  preview: string;
  content: string;
  dateCreated: string;
  unlockDate?: string; // Used for Date-based or Text-based condition string storage
  unlockCondition?: string; // New: Explicitly store condition text if needed separately
  type?: LetterType; // New: Track the type of letter
  status: LetterStatus;
  isLocked: boolean;
  imageUrl?: string;
  isDeleted?: boolean;
  isArchived?: boolean;
}

export interface CalendarDay {
  day: number | null;
  isToday?: boolean;
  isSelected?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  memberSince: string;
  stats: {
    sent: number;
    received: number;
    locked: number;
  }
}
