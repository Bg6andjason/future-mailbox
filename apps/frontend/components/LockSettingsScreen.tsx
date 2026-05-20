import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { SwipeBackPage } from './SwipeBackPage';
import { LetterType } from '../types';

interface LockSettingsScreenProps {
  onBack: () => void;
  onConfirm: (data: { unlockDate?: string, unlockCondition?: string }) => void;
  letterType: LetterType;
}

export const LockSettingsScreen: React.FC<LockSettingsScreenProps> = ({ onBack, onConfirm, letterType }) => {
  const [conditionText, setConditionText] = useState('');
  
  // Calendar State
  const [viewDate, setViewDate] = useState(new Date()); // Controls the month being viewed
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Constants
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

  // Identify what needs to be shown based on LetterType
  const showDate = letterType === 'time_capsule' || letterType === 'growth' || letterType === 'support';
  const showCondition = letterType === 'life_event' || letterType === 'growth' || letterType === 'support';
  const isAndLogic = letterType === 'growth';
  const isOrLogic = letterType === 'support';

  // Calendar Logic
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleDateSelect = (day: number) => {
    const newDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    if (newDate < today) return; // Prevent selecting past dates
    setSelectedDate(newDate);
  };

  const handleConfirm = () => {
    if (selectedDate) {
        const deliverAt = new Date(selectedDate);
        deliverAt.setHours(9, 0, 0, 0);
        onConfirm({
            unlockDate: deliverAt.toISOString(),
            unlockCondition: conditionText.trim() || undefined
        });
        return;
    }

    let dateStr = undefined;
    if (selectedDate) {
        dateStr = `${selectedDate.getFullYear()}年 ${selectedDate.getMonth() + 1}月 ${selectedDate.getDate()}日`;
    }

    onConfirm({ 
        unlockDate: dateStr,
        unlockCondition: conditionText.trim() || undefined
    });
  };

  const renderCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(viewDate);
    const startDay = getFirstDayOfMonth(viewDate);
    const grid = [];

    // Empty cells for offset
    for (let i = 0; i < startDay; i++) {
        grid.push(<div key={`empty-${i}`} className="h-9 w-9 md:h-10 md:w-10"></div>);
    }

    // Day cells
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
        const isToday = currentDate.getTime() === today.getTime();
        const isSelected = selectedDate?.getTime() === currentDate.getTime();
        const isPast = currentDate < today;

        grid.push(
            <button
                key={day}
                onClick={() => handleDateSelect(day)}
                disabled={isPast}
                className={`
                    h-9 w-9 md:h-10 md:w-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200
                    ${isSelected 
                        ? 'bg-primary text-white shadow-lg shadow-primary/30 scale-105 font-bold' 
                        : isPast 
                            ? 'text-slate-700 cursor-not-allowed' 
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }
                    ${isToday && !isSelected ? 'ring-1 ring-primary text-primary' : ''}
                `}
            >
                {day}
            </button>
        );
    }
    return grid;
  };

  // Validation
  let isValid = false;
  if (letterType === 'time_capsule') {
      isValid = !!selectedDate;
  } else if (letterType === 'life_event') {
      isValid = !!conditionText.trim();
  } else if (letterType === 'growth') {
      isValid = !!selectedDate && !!conditionText.trim();
  } else if (letterType === 'support') {
      isValid = !!selectedDate || !!conditionText.trim();
  }

  const getTypeTitle = () => {
      switch(letterType) {
          case 'growth': return '成長型：日期 + 條件';
          case 'life_event': return '人生事件型：條件';
          case 'time_capsule': return '時間膠囊：日期';
          case 'support': return '支持型：日期 或 條件';
      }
  };

  const getTypeDesc = () => {
      switch(letterType) {
          case 'growth': return '請設定截止日期與目標，兩者皆需達成。';
          case 'life_event': return '請設定觸發開啟的特定人生時刻。';
          case 'time_capsule': return '請選擇未來的某一天。';
          case 'support': return '設定日期或當遭遇特定情況時開啟。';
      }
  };

  return (
    <SwipeBackPage onBack={onBack}>
        <div className="font-display antialiased bg-background-dark text-white min-h-screen md:flex md:items-center md:justify-center md:p-6">
        <div className="relative flex h-full min-h-screen md:min-h-0 md:h-auto md:max-h-[800px] w-full md:max-w-5xl flex-col md:flex-row overflow-hidden md:rounded-3xl md:border md:border-white/10 shadow-2xl bg-background-dark md:bg-card-dark">
            
            {/* Header (Absolute on mobile, relative flow on desktop) */}
            <div className="flex items-center p-4 justify-between z-10 md:absolute md:top-0 md:left-0 md:w-full md:p-6">
                <button 
                    id="ob-back-btn"
                    onClick={onBack}
                    className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-slate-200"
                >
                    <Icon name="close" className="text-lg" />
                    <span className="text-sm font-medium">取消</span>
                </button>
                <div className="w-20 md:hidden"></div>
            </div>

            {/* Left Column (Desktop): Context */}
            <div className="flex-col px-4 pt-16 md:pt-24 md:pb-12 md:pl-12 md:pr-8 md:w-[35%] md:border-r md:border-white/5 md:bg-subtle-dark/20 hidden md:flex">
                <div className="flex flex-col items-start mb-8">
                    <h2 className="text-4xl font-bold leading-tight tracking-tight text-white mb-4">
                        設定<br/>解鎖方式
                    </h2>
                    <p className="text-slate-400 leading-relaxed mb-6">
                        {getTypeDesc()}
                    </p>
                    <div className="px-4 py-2 bg-primary/10 rounded-lg border border-primary/20 text-primary text-sm font-bold flex items-center gap-2">
                        <Icon name="info" className="text-lg" />
                        {getTypeTitle()}
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col px-4 overflow-y-auto pb-48 no-scrollbar md:pb-0 md:pt-24 md:px-12 md:bg-background-dark/50 md:justify-start">
                
                {/* Mobile Header */}
                <div className="flex flex-col items-center pt-4 pb-6 md:hidden">
                    <h2 className="text-2xl font-bold text-white mb-2">設定解鎖條件</h2>
                    <p className="text-xs text-slate-400">{getTypeTitle()}</p>
                </div>

                <div className="flex flex-col gap-8 pb-10">
                    
                    {/* Date Picker Section */}
                    {showDate && (
                        <div className="animate-fade-in-up">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Icon name="calendar_today" className="text-sm" />
                                選擇日期
                            </h3>
                            <div className="bg-card-dark rounded-2xl p-4 border border-white/5 shadow-inner md:max-w-sm mx-auto">
                                <div className="flex items-center justify-between px-2 mb-4">
                                    <button onClick={handlePrevMonth} className="p-2 hover:bg-white/10 rounded-full text-slate-300">
                                        <Icon name="chevron_left" className="text-xl" />
                                    </button>
                                    <span className="font-bold">{viewDate.getFullYear()}年 {viewDate.getMonth() + 1}月</span>
                                    <button onClick={handleNextMonth} className="p-2 hover:bg-white/10 rounded-full text-slate-300">
                                        <Icon name="chevron_right" className="text-xl" />
                                    </button>
                                </div>
                                <div className="grid grid-cols-7 gap-y-2 place-items-center">
                                    {WEEKDAYS.map(d => <div key={d} className="text-xs text-slate-500 font-medium py-2">{d}</div>)}
                                    {renderCalendarGrid()}
                                </div>
                                <div className="mt-4 text-center">
                                    <p className="text-xs text-primary h-4">
                                        {selectedDate ? `${selectedDate.getFullYear()}年${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日` : ''}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Logic Operator Visual */}
                    {isAndLogic && (
                        <div className="flex items-center justify-center gap-4 opacity-50">
                            <div className="h-px bg-white/20 flex-1"></div>
                            <span className="text-xs font-bold bg-white/10 px-2 py-1 rounded">AND (且)</span>
                            <div className="h-px bg-white/20 flex-1"></div>
                        </div>
                    )}

                    {isOrLogic && (
                        <div className="flex items-center justify-center gap-4 opacity-50">
                            <div className="h-px bg-white/20 flex-1"></div>
                            <span className="text-xs font-bold bg-white/10 px-2 py-1 rounded">OR (或)</span>
                            <div className="h-px bg-white/20 flex-1"></div>
                        </div>
                    )}

                    {/* Condition Section */}
                    {showCondition && (
                        <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <Icon name="psychology_alt" className="text-sm" />
                                設定條件
                            </h3>
                            
                            <textarea
                                value={conditionText}
                                onChange={(e) => setConditionText(e.target.value)}
                                placeholder="請輸入觸發條件..."
                                className="w-full h-32 bg-card-dark rounded-xl border border-white/5 p-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 resize-none"
                            />
                        </div>
                    )}

                </div>
            </div>

            {/* Footer (Mobile Fixed / Desktop Absolute) */}
            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-background-dark via-background-dark to-transparent pt-12 pb-6 px-4 flex flex-col items-center gap-4 z-20 md:hidden">
                <button 
                    onClick={handleConfirm}
                    disabled={!isValid}
                    className="w-full h-14 bg-primary hover:bg-teal-600 active:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-[17px] shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 group"
                >
                    <Icon name="lock" className="text-[20px] group-hover:scale-110 transition-transform" />
                    密封信件
                </button>
            </div>

            <div className="hidden md:flex absolute bottom-8 right-8 z-30">
                <button 
                onClick={handleConfirm}
                disabled={!isValid}
                className="h-14 px-8 bg-primary hover:bg-teal-600 active:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-[17px] shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-2 group hover:scale-105"
            >
                <Icon name="lock" className="text-[20px] group-hover:scale-110 transition-transform" />
                密封信件
            </button>
            </div>
        </div>
        </div>
    </SwipeBackPage>
  );
};
