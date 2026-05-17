import { useEffect } from 'react';

/**
 * A hook that detects a swipe from the left edge of the screen to trigger a back action.
 * Standard iOS/Android "Back" gesture behavior.
 * 
 * @param onBack The function to call when the swipe is detected
 * @param isActive Whether the listener should be active (default true)
 */
export const useSwipeBack = (onBack: () => void, isActive: boolean = true) => {
  useEffect(() => {
    if (!isActive) return;

    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      // Only track single touch
      if (e.touches.length !== 1) return;
      
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      // Only track single touch end
      if (e.changedTouches.length !== 1) return;

      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;

      const deltaX = touchEndX - touchStartX;
      const deltaY = Math.abs(touchEndY - touchStartY);

      // Gesture Conditions:
      // 1. Start from the left edge (within 50px) - Critical for edge swipe
      // 2. Swipe distance > 60px - Ensure intent
      // 3. Horizontal dominance (deltaX > deltaY * 1.5) - Prevent confusion with scrolling
      if (touchStartX < 50 && deltaX > 60 && deltaX > deltaY * 1.5) {
        onBack();
      }
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onBack, isActive]);
};
