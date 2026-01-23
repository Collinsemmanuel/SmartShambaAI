'use client';

import * as React from 'react';
import { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

export type SnapPoint = 'collapsed' | 'half' | 'full';

interface BottomSheetProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose?: () => void;
  initialSnapPoint?: SnapPoint;
  snapPoints?: {
    collapsed: number; // pixels from bottom
    half: number;
    full: number;
  };
  showOverlay?: boolean;
  showHandle?: boolean;
  className?: string;
  headerContent?: React.ReactNode;
  onSnapPointChange?: (snapPoint: SnapPoint) => void;
}

const DEFAULT_SNAP_POINTS = {
  collapsed: 120,
  half: typeof window !== 'undefined' ? window.innerHeight * 0.5 : 400,
  full: typeof window !== 'undefined' ? window.innerHeight * 0.9 : 720,
};

export function BottomSheet({
  children,
  isOpen,
  onClose,
  initialSnapPoint = 'half',
  snapPoints = DEFAULT_SNAP_POINTS,
  showOverlay = true,
  showHandle = true,
  className,
  headerContent,
  onSnapPointChange,
}: BottomSheetProps) {
  const [currentSnapPoint, setCurrentSnapPoint] = useState<SnapPoint>(initialSnapPoint);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const sheetRef = useRef<HTMLDivElement>(null);
  const startYRef = useRef(0);
  const currentYRef = useRef(0);
  const initialHeightRef = useRef(0);

  // Update snap points based on window size
  const [dynamicSnapPoints, setDynamicSnapPoints] = useState(snapPoints);

  useEffect(() => {
    const updateSnapPoints = () => {
      setDynamicSnapPoints({
        collapsed: snapPoints.collapsed,
        half: Math.min(snapPoints.half, window.innerHeight * 0.5),
        full: Math.min(snapPoints.full, window.innerHeight * 0.9),
      });
    };

    updateSnapPoints();
    window.addEventListener('resize', updateSnapPoints);
    return () => window.removeEventListener('resize', updateSnapPoints);
  }, [snapPoints]);

  const getHeight = useCallback(
    (snapPoint: SnapPoint): number => {
      return dynamicSnapPoints[snapPoint];
    },
    [dynamicSnapPoints]
  );

  const findNearestSnapPoint = useCallback(
    (height: number): SnapPoint => {
      const points = [
        { name: 'collapsed' as const, value: dynamicSnapPoints.collapsed },
        { name: 'half' as const, value: dynamicSnapPoints.half },
        { name: 'full' as const, value: dynamicSnapPoints.full },
      ];

      let nearest = points[0];
      let minDiff = Math.abs(height - points[0].value);

      for (const point of points) {
        const diff = Math.abs(height - point.value);
        if (diff < minDiff) {
          minDiff = diff;
          nearest = point;
        }
      }

      return nearest.name;
    },
    [dynamicSnapPoints]
  );

  const handleDragStart = useCallback(
    (clientY: number) => {
      setIsDragging(true);
      startYRef.current = clientY;
      currentYRef.current = clientY;
      initialHeightRef.current = getHeight(currentSnapPoint);
    },
    [currentSnapPoint, getHeight]
  );

  const handleDragMove = useCallback(
    (clientY: number) => {
      if (!isDragging) return;

      const delta = startYRef.current - clientY;
      currentYRef.current = clientY;

      // Calculate new height
      const newHeight = Math.max(
        dynamicSnapPoints.collapsed,
        Math.min(dynamicSnapPoints.full, initialHeightRef.current + delta)
      );

      setDragOffset(newHeight - getHeight(currentSnapPoint));
    },
    [isDragging, dynamicSnapPoints, currentSnapPoint, getHeight]
  );

  const handleDragEnd = useCallback(() => {
    if (!isDragging) return;

    const currentHeight = getHeight(currentSnapPoint) + dragOffset;
    const nearestSnap = findNearestSnapPoint(currentHeight);

    // Check if user swiped down significantly from collapsed position
    const swipeVelocity = startYRef.current - currentYRef.current;
    if (currentSnapPoint === 'collapsed' && swipeVelocity < -100) {
      onClose?.();
    } else {
      setCurrentSnapPoint(nearestSnap);
      onSnapPointChange?.(nearestSnap);
    }

    setIsDragging(false);
    setDragOffset(0);
  }, [
    isDragging,
    dragOffset,
    currentSnapPoint,
    getHeight,
    findNearestSnapPoint,
    onClose,
    onSnapPointChange,
  ]);

  // Mouse events
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      handleDragStart(e.clientY);
    },
    [handleDragStart]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      handleDragMove(e.clientY);
    },
    [handleDragMove]
  );

  const handleMouseUp = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  // Touch events
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      handleDragStart(e.touches[0].clientY);
    },
    [handleDragStart]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      handleDragMove(e.touches[0].clientY);
    },
    [handleDragMove]
  );

  const handleTouchEnd = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  // Add global event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  // Reset to initial snap point when sheet opens
  useEffect(() => {
    if (isOpen) {
      setCurrentSnapPoint(initialSnapPoint);
    }
  }, [isOpen, initialSnapPoint]);

  const currentHeight = getHeight(currentSnapPoint) + dragOffset;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      {showOverlay && (
        <div
          className={cn(
            'fixed inset-0 bg-black/30 z-40 transition-opacity duration-300',
            isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Bottom Sheet */}
      <div
        ref={sheetRef}
        className={cn(
          'fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl shadow-2xl',
          'transition-[height] ease-out',
          isDragging ? 'duration-0' : 'duration-300',
          className
        )}
        style={{
          height: `${currentHeight}px`,
          maxHeight: '90vh',
        }}
        role="dialog"
        aria-modal="true"
      >
        {/* Drag Handle Area */}
        <div
          className="w-full pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none select-none"
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
        >
          {showHandle && (
            <div className="w-10 h-1.5 bg-muted-foreground/30 rounded-full mx-auto" />
          )}
        </div>

        {/* Header Content */}
        {headerContent && (
          <div className="px-4 pb-3 border-b">{headerContent}</div>
        )}

        {/* Content */}
        <div
          className={cn(
            'overflow-y-auto overscroll-contain',
            headerContent ? 'px-4 py-3' : 'px-4 pb-4'
          )}
          style={{
            height: `calc(100% - ${showHandle ? 28 : 0}px - ${headerContent ? 60 : 0}px)`,
          }}
        >
          {children}
        </div>
      </div>
    </>
  );
}

// Hook to manage bottom sheet state
export function useBottomSheet(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [snapPoint, setSnapPoint] = useState<SnapPoint>('half');

  const open = useCallback((initialSnap?: SnapPoint) => {
    if (initialSnap) setSnapPoint(initialSnap);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return {
    isOpen,
    snapPoint,
    setSnapPoint,
    open,
    close,
    toggle,
  };
}
