import { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { Loader2 } from 'lucide-react';

export default function PullToRefresh({ onRefresh, children }) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isPulling, setIsPulling] = useState(false);
  const containerRef = useRef(null);
  const startY = useRef(0);
  const y = useMotionValue(0);
  const opacity = useTransform(y, [0, 80], [0, 1]);
  const rotate = useTransform(y, [0, 80], [0, 180]);

  const handleTouchStart = (e) => {
    const scrollTop = containerRef.current?.scrollTop || window.scrollY;
    if (scrollTop === 0 && !isRefreshing) {
      startY.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e) => {
    if (!isPulling || isRefreshing) return;
    const currentY = e.touches[0].clientY;
    const deltaY = Math.max(0, (currentY - startY.current) * 0.5);
    if (deltaY > 0 && deltaY < 100) {
      y.set(deltaY);
    }
  };

  const handleTouchEnd = async () => {
    if (!isPulling) return;
    setIsPulling(false);
    
    if (y.get() > 60 && !isRefreshing) {
      setIsRefreshing(true);
      animate(y, 60, { type: 'spring', stiffness: 300, damping: 30 });
      await onRefresh?.();
      animate(y, 0, { type: 'spring', stiffness: 300, damping: 30 }).then(() => {
        setIsRefreshing(false);
      });
    } else {
      animate(y, 0, { type: 'spring', stiffness: 300, damping: 30 });
    }
  };

  useEffect(() => {
    const container = containerRef.current || window;
    const options = { passive: true };
    
    container.addEventListener('touchstart', handleTouchStart, options);
    container.addEventListener('touchmove', handleTouchMove, options);
    container.addEventListener('touchend', handleTouchEnd, options);
    
    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isPulling, isRefreshing]);

  return (
    <div ref={containerRef} className="relative">
      <motion.div
        style={{ y }}
        className="absolute top-0 left-0 right-0 pointer-events-none"
      >
        <motion.div
          style={{ opacity }}
          className="flex items-center justify-center h-16"
        >
          <motion.div style={{ rotate }}>
            {isRefreshing ? (
              <Loader2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin" />
            ) : (
              <div className="w-5 h-5 text-indigo-600 dark:text-indigo-400">↓</div>
            )}
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.div style={{ y }}>
        {children}
      </motion.div>
    </div>
  );
}