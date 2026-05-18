import React, { useState, useRef, useEffect } from 'react';

interface SwipeBackPageProps {
  children: React.ReactNode;
  onBack: () => void;
  className?: string;
  disabled?: boolean;
}

export const SwipeBackPage: React.FC<SwipeBackPageProps> = ({ children, onBack, className = "", disabled = false }) => {
  const [translateX, setTranslateX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  
  const startX = useRef<number>(0);
  const currentX = useRef<number>(0);
  const screenWidth = useRef<number>(typeof window !== 'undefined' ? window.innerWidth : 0);
  const requestRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const handleResize = () => {
        screenWidth.current = window.innerWidth;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    if (disabled || isAnimating) return;
    
    // Only trigger if starting from the left edge (40px zone)
    if (e.touches[0].clientX > 40) return;

    startX.current = e.touches[0].clientX;
    currentX.current = startX.current;
    setIsDragging(true);
    setTranslateX(0);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    currentX.current = e.touches[0].clientX;
    const delta = currentX.current - startX.current;
    
    // Prevent scrolling vertically while swiping
    if (delta > 10) {
        if (e.cancelable) e.preventDefault();
    }

    // Update position (clamped to positive)
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(() => {
        setTranslateX(Math.max(0, delta));
    });
  };

  const onTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const threshold = screenWidth.current * 0.35; // Trigger if dragged > 35% of screen
    const velocity = currentX.current - startX.current; // Simple velocity proxy

    if (translateX > threshold || velocity > 150) {
      // Complete the back action
      setIsAnimating(true);
      setTranslateX(screenWidth.current); // Slide all the way out
      
      setTimeout(() => {
        onBack();
        // Reset after navigation is assumed complete (React unmounts usually, but just in case)
      }, 300);
    } else {
      // Snap back to 0
      setIsAnimating(true);
      setTranslateX(0);
      setTimeout(() => {
        setIsAnimating(false);
      }, 300);
    }
  };

  return (
    <div 
        className={`fixed inset-0 z-50 bg-background-dark overflow-y-auto ${className}`}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
            transform: `translateX(${translateX}px)`,
            transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
            boxShadow: isDragging || translateX > 0 ? '-20px 0 50px rgba(0,0,0,0.5)' : 'none'
        }}
    >
        {/* Invisible strip for Onboarding targeting */}
        <div id="ob-swipe-trigger" className="absolute left-0 top-0 bottom-0 w-10 z-[60] pointer-events-none" />
        
        {children}
    </div>
  );
};