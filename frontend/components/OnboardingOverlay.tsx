import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';

export interface Step {
  id: string;
  targetId?: string;
  targetIds?: string[];
  targetPosition?: React.CSSProperties;
  tooltipPosition?: React.CSSProperties;
  tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  title: string;
  description: string;
  showNextButton?: boolean;
  hideSkip?: boolean;
  forceRelativePosition?: boolean;
  elevatedIds?: string[];
  variant?: 'default' | 'swipe-gesture';
}

interface OnboardingOverlayProps {
  steps: Step[];
  onComplete: () => void;
  onSkip: () => void;
  initialStep?: number;
  onStepChange?: (step: number) => void;
}

export const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({ 
  steps, 
  onComplete, 
  onSkip, 
  initialStep = 0,
  onStepChange 
}) => {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isExiting, setIsExiting] = useState(false);
  
  // We track window size to ensure re-renders on resize
  const [, setWindowSize] = useState({ 
    width: typeof window !== 'undefined' ? window.innerWidth : 0, 
    height: typeof window !== 'undefined' ? window.innerHeight : 0 
  });

  const [targetRectState, setTargetRectState] = useState<DOMRect | null>(null);
  const [targetBorderRadius, setTargetBorderRadius] = useState<number>(0);
  const [dynamicTooltipPos, setDynamicTooltipPos] = useState<React.CSSProperties>({});
  
  const retryCount = useRef(0);
  
  // Swipe detection refs
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  useEffect(() => {
    if (onStepChange) {
      onStepChange(currentStep);
    }
  }, [currentStep, onStepChange]);

  // Elevation Effect: Manage z-index and position of highlighted elements
  useEffect(() => {
      if (!steps || steps.length === 0) return;
      
      const currentStepConfig = steps[currentStep];
      // Skip elevation logic for swipe gesture variant as it uses a full screen overlay
      if (currentStepConfig.variant === 'swipe-gesture') return;

      const currentTargetIds = currentStepConfig.targetIds || (currentStepConfig.targetId ? [currentStepConfig.targetId] : []);
      const currentElevatedIds = currentStepConfig.elevatedIds || [];
      const idsToElevate = currentElevatedIds.length > 0 ? currentElevatedIds : currentTargetIds;

      const cleanupTasks: Array<() => void> = [];

      idsToElevate.forEach(id => {
          const el = document.getElementById(id);
          if (el) {
              const originalZIndex = el.style.zIndex;
              const originalPosition = el.style.position;
              const computed = window.getComputedStyle(el);
              const isStatic = computed.position === 'static';
              
              el.style.zIndex = '9991'; 
              if (isStatic) {
                  el.style.position = 'relative';
              }

              cleanupTasks.push(() => {
                  el.style.zIndex = originalZIndex;
                  el.style.position = originalPosition;
              });
          }
      });

      return () => {
          cleanupTasks.forEach(c => c());
      };
  }, [currentStep, steps]);

  if (!steps || steps.length === 0) return null;

  const step = steps[currentStep];

  // Helper: Rounded Rect Path
  const getRoundedRectPath = (x: number, y: number, w: number, h: number, r: number) => {
    const rC = Math.min(r, w/2, h/2);
    return `M${x + rC},${y} L${x + w - rC},${y} Q${x + w},${y} ${x + w},${y + rC} L${x + w},${y + h - rC} Q${x + w},${y + h} ${x + w - rC},${y + h} L${x + rC},${y + h} Q${x},${y + h} ${x},${y + h - rC} L${x},${y + rC} Q${x},${y} ${x + rC},${y}`;
  };

  const updatePositions = useCallback(() => {
    setWindowSize({ width: window.innerWidth, height: window.innerHeight });

    const currentStepConfig = steps[currentStep];
    
    // Skip calculation for swipe gesture
    if (currentStepConfig.variant === 'swipe-gesture') {
        setTargetRectState(null);
        return;
    }

    let targetRect: DOMRect | null = null;
    let foundElement: HTMLElement | null = null;

    const candidates = currentStepConfig.targetIds || (currentStepConfig.targetId ? [currentStepConfig.targetId] : []);

    for (const id of candidates) {
        const el = document.getElementById(id);
        if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                foundElement = el;
                targetRect = rect;
                break;
            }
        }
    }

    setTargetRectState(targetRect);

    if (foundElement) {
        const computedStyle = window.getComputedStyle(foundElement);
        const radiusStr = computedStyle.borderRadius;
        const radius = parseFloat(radiusStr) || 0;
        setTargetBorderRadius(radius);
        retryCount.current = 0;
    } else if (candidates.length > 0) {
        if (retryCount.current < 60) {
            retryCount.current += 1;
            return; 
        }
    }
    
    // Tooltip positioning logic...
    if (targetRect && currentStepConfig.tooltipPlacement) {
        const gap = 16; 
        const screenPadding = 16;
        const tooltipWidth = Math.min(280, window.innerWidth - (screenPadding * 2));
        
        const getClampedPos = (targetCenter: number, dimension: number, windowDim: number) => {
             const half = dimension / 2;
             let start = targetCenter - half;
             start = Math.max(screenPadding, start);
             start = Math.min(start, windowDim - dimension - screenPadding);
             return start;
        };

        let tooltipStyle: React.CSSProperties = {
            position: 'absolute',
            width: `${tooltipWidth}px`, 
            maxWidth: '90vw',
            transition: 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
        };

        let placement = currentStepConfig.tooltipPlacement;
        if (placement === 'right' && (targetRect.right + gap + tooltipWidth > window.innerWidth)) {
            placement = 'left';
        }

        switch (placement) {
            case 'top':
                tooltipStyle.bottom = `${window.innerHeight - targetRect.top + gap}px`;
                tooltipStyle.left = `${getClampedPos(targetRect.left + targetRect.width / 2, tooltipWidth, window.innerWidth)}px`;
                break;
            case 'bottom':
                tooltipStyle.top = `${targetRect.bottom + gap}px`;
                tooltipStyle.left = `${getClampedPos(targetRect.left + targetRect.width / 2, tooltipWidth, window.innerWidth)}px`;
                break;
            case 'left':
                const spaceLeft = targetRect.left - gap - screenPadding;
                if (spaceLeft < tooltipWidth) {
                     tooltipStyle.width = `${Math.max(150, spaceLeft)}px`;
                     tooltipStyle.right = `${window.innerWidth - targetRect.left + gap}px`;
                } else {
                     tooltipStyle.right = `${window.innerWidth - targetRect.left + gap}px`;
                }
                tooltipStyle.top = `${targetRect.top + targetRect.height / 2}px`;
                tooltipStyle.transform = 'translateY(-50%)';
                break;
            case 'right':
                const spaceRight = window.innerWidth - targetRect.right - gap - screenPadding;
                if (spaceRight < tooltipWidth) {
                     tooltipStyle.width = `${Math.max(150, spaceRight)}px`;
                     tooltipStyle.left = `${targetRect.right + gap}px`;
                } else {
                     tooltipStyle.left = `${targetRect.right + gap}px`;
                }
                tooltipStyle.top = `${targetRect.top + targetRect.height / 2}px`;
                tooltipStyle.transform = 'translateY(-50%)';
                break;
            case 'center':
                tooltipStyle.top = '50%';
                tooltipStyle.left = '50%';
                tooltipStyle.transform = 'translate(-50%, -50%)';
                break;
        }
        setDynamicTooltipPos(tooltipStyle);
    } else if (currentStepConfig.tooltipPosition) {
        setDynamicTooltipPos(currentStepConfig.tooltipPosition);
    } else {
        setDynamicTooltipPos({});
    }

  }, [currentStep, steps]);

  useLayoutEffect(() => {
    retryCount.current = 0;
    updatePositions();

    let frameId: number;
    const startTime = Date.now();
    const animate = () => {
      updatePositions();
      if (Date.now() - startTime < 2000) frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    
    window.addEventListener('resize', updatePositions);
    window.addEventListener('scroll', updatePositions, true);
    return () => {
        window.removeEventListener('resize', updatePositions);
        window.removeEventListener('scroll', updatePositions, true);
        cancelAnimationFrame(frameId);
    };
  }, [currentStep, updatePositions, steps]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      finish();
    }
  };

  const finish = () => {
    setIsExiting(true);
    setTimeout(onComplete, 300);
  };

  const handleSkip = () => {
    setIsExiting(true);
    setTimeout(onSkip, 300);
  };

  // Touch Handlers for Swipe Gesture Simulation
  const handleTouchStart = (e: React.TouchEvent) => {
      e.stopPropagation();
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
      e.stopPropagation();
      // Prevent scrolling when trying to swipe
      if (step.variant === 'swipe-gesture') {
        e.preventDefault();
      }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
      e.stopPropagation();
      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;
      const deltaX = touchEndX - touchStartX.current;
      const deltaY = Math.abs(touchEndY - touchStartY.current);

      // Swipe right detection:
      // 1. Move right by at least 50px
      // 2. Horizontal movement > vertical movement
      if (deltaX > 50 && deltaX > deltaY) {
          handleNext();
      }
  };

  const isWelcomeStep = (s: Step) => {
    return s.id === 'welcome' || (s.targetPosition?.top === '50%' && s.targetPosition?.width === '0px');
  };

  const isWelcome = currentStep === 0 && isWelcomeStep(step);
  const hasWelcomeStep = steps.length > 0 && isWelcomeStep(steps[0]);
  const displayTotal = hasWelcomeStep ? Math.max(0, steps.length - 1) : steps.length;
  const displayCurrent = hasWelcomeStep ? currentStep : currentStep + 1;

  // --- Render Logic for Swipe Gesture Variant ---
  if (step.variant === 'swipe-gesture') {
      return createPortal(
        <div 
            className={`fixed inset-0 z-[9999] overflow-hidden transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-100'}`}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            {/* Full Screen Dark Backdrop */}
            <div className="absolute inset-0 bg-black/85 backdrop-blur-sm"></div>

            {/* Left Edge Indicator Container */}
            <div className="absolute left-0 top-0 bottom-0 w-24 flex flex-col items-center justify-center pointer-events-none">
                {/* Gradient Strip */}
                <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-primary/20 to-transparent"></div>
                
                <div className="z-10 flex flex-col items-center gap-6 animate-pulse-slow">
                    {/* Vertical Text */}
                    <div className="text-white/90 text-xl font-bold tracking-[0.5em] [writing-mode:vertical-rl] drop-shadow-lg font-display">
                        向右滑動
                    </div>

                    {/* Animated Arrow */}
                    <div className="text-primary filter drop-shadow-[0_0_10px_rgba(94,141,131,0.8)] animate-[swipeRight_1.5s_ease-in-out_infinite]">
                        <Icon name="arrow_forward" className="text-5xl" />
                    </div>
                </div>
            </div>

            {/* Central Info - UNIFIED STYLE with Tooltip */}
            {/* Added pl-24 to push content right, avoiding overlap with left indicator */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-auto px-6 pl-24">
                <div className="relative bg-white dark:bg-card-dark text-slate-900 dark:text-white rounded-xl p-5 shadow-2xl animate-fade-in filter drop-shadow-lg border border-slate-100 dark:border-white/10 w-full max-w-[280px]">
                    
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                                <Icon name="swipe_right" className="text-xl" />
                            </div>
                            <h3 className="font-bold text-base">{step.title}</h3>
                        </div>
                        <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">{displayCurrent} / {displayTotal}</span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
                        {step.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                        {!step.hideSkip ? <button onClick={handleSkip} className="text-xs text-slate-400 font-medium hover:text-slate-600 dark:hover:text-slate-200">略過</button> : <div></div>}
                        <button 
                            onClick={handleNext} 
                            className="px-4 py-1.5 bg-slate-900 dark:bg-white dark:text-black text-white text-xs font-bold rounded-lg hover:opacity-90 transition-opacity"
                        >
                            {currentStep === steps.length - 1 ? '完成' : '下一步'}
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes swipeRight {
                    0% { transform: translateX(0); opacity: 0; }
                    20% { opacity: 1; }
                    80% { opacity: 1; }
                    100% { transform: translateX(20px); opacity: 0; }
                }
            `}</style>
        </div>,
        document.body
      );
  }

  // --- Render Logic for Default Variant ---

  // --- SVG Mask Logic ---
  const padding = 8; 
  const BUFFER = 20000;
  
  let d = `M-${BUFFER},-${BUFFER} L${BUFFER},-${BUFFER} L${BUFFER},${BUFFER} L-${BUFFER},${BUFFER} Z`;

  if (targetRectState && !isWelcome) {
      const t = targetRectState;
      const hX = t.left - padding;
      const hY = t.top - padding;
      const hW = t.width + (padding * 2);
      const hH = t.height + (padding * 2);
      const hR = targetBorderRadius ? targetBorderRadius + (padding / 2) : 12;

      d += ` ${getRoundedRectPath(hX, hY, hW, hH, hR)}`;
  }

  const pulseStyle: React.CSSProperties = targetRectState ? {
      top: targetRectState.top - padding,
      left: targetRectState.left - padding,
      width: targetRectState.width + (padding * 2),
      height: targetRectState.height + (padding * 2),
      borderRadius: targetBorderRadius ? targetBorderRadius + (padding / 2) : 12,
  } : {};

  return createPortal(
    <div className={`fixed inset-0 z-[9995] overflow-hidden transition-opacity duration-300 pointer-events-none ${isExiting ? 'opacity-0' : 'opacity-100'}`}>
      
      {/* SVG Overlay Mask */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none z-[9990]"
        width="100%"
        height="100%"
        style={{ position: 'fixed', top: 0, left: 0 }}
        xmlns="http://www.w3.org/2000/svg"
      >
         <path 
            d={d} 
            fill="rgba(23, 27, 26, 0.85)" 
            fillRule="evenodd" 
            style={{ pointerEvents: 'auto' }} 
         />
      </svg>

      {/* Visual Pulse Border */}
      {targetRectState && !isWelcome && (
        <div 
            className="absolute z-[9992] pointer-events-none border-2 border-primary/50 animate-pulse shadow-[0_0_15px_rgba(94,141,131,0.5)]"
            style={pulseStyle}
        ></div>
      )}

      {/* Welcome Modal */}
      {isWelcome && (
        <div className="absolute inset-0 flex items-center justify-center p-6 animate-fade-in-up z-[9995] pointer-events-auto">
           <div className="bg-white dark:bg-card-dark w-full max-w-sm rounded-3xl p-8 shadow-2xl border border-slate-200 dark:border-white/10 text-center relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl"></div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 rotate-3">
                    <Icon name="waving_hand" className="text-3xl text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">{step.title}</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8">{step.description}</p>
                <button onClick={handleNext} className="w-full py-3.5 bg-primary hover:bg-teal-600 text-white rounded-xl font-bold text-base shadow-lg shadow-primary/25 transition-transform active:scale-95 flex items-center justify-center gap-2">
                  開始導覽 <Icon name="arrow_forward" className="text-sm" />
                </button>
                {!step.hideSkip && (
                    <button onClick={handleSkip} className="mt-4 text-xs text-slate-400 hover:text-slate-300 font-medium">略過教學</button>
                )}
              </div>
           </div>
        </div>
      )}

      {/* Popover Tooltips */}
      {!isWelcome && (
          <div className="absolute z-[9995] pointer-events-auto transition-all duration-500" style={dynamicTooltipPos}>
             <div className="relative bg-white dark:bg-card-dark text-slate-900 dark:text-white rounded-xl p-4 shadow-xl animate-fade-in filter drop-shadow-lg border border-slate-100 dark:border-white/10">
                <div className="flex justify-between items-start mb-2">
                   <h3 className="font-bold text-base">{step.title}</h3>
                   <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">{displayCurrent} / {displayTotal}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{step.description}</p>
                <div className="flex items-center justify-between">
                   {!step.hideSkip ? <button onClick={handleSkip} className="text-xs text-slate-400 font-medium hover:text-slate-600 dark:hover:text-slate-200">略過</button> : <div></div>}
                   <button onClick={handleNext} className="px-4 py-1.5 bg-slate-900 dark:bg-white dark:text-black text-white text-xs font-bold rounded-lg hover:opacity-90 transition-opacity">{currentStep === steps.length - 1 ? '完成' : '下一步'}</button>
                </div>
             </div>
          </div>
      )}

    </div>,
    document.body
  );
};