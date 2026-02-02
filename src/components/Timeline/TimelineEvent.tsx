import { useRef, useState, useCallback, useEffect } from 'react';
import { LifeEvent, getCategoryColor } from '../../types';
import { parseDate, daysBetween, isFuture, formatDate, addDays } from '../../utils/dateUtils';
import './Timeline.css';

type DragMode = 'move' | 'resize-start' | 'resize-end' | null;

const EVENT_HEIGHT = 36;
const EVENT_GAP = 8;

interface TimelineEventProps {
  event: LifeEvent;
  timelineStart: Date;
  pixelsPerDay: number;
  onClick: (event: LifeEvent) => void;
  onEventUpdate: (id: string, updates: { startDate?: string; endDate?: string }) => void;
  row?: number;
}

export function TimelineEvent({
  event,
  timelineStart,
  pixelsPerDay,
  onClick,
  onEventUpdate,
  row = 0,
}: TimelineEventProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [dragMode, setDragMode] = useState<DragMode>(null);
  const [tempPosition, setTempPosition] = useState<{ left: number; width: number } | null>(null);

  const dragStartRef = useRef<{ x: number; originalLeft: number; originalWidth: number } | null>(null);

  const startDate = parseDate(event.startDate);
  const endDate = event.endDate ? parseDate(event.endDate) : new Date();

  const startOffset = daysBetween(timelineStart, startDate);
  const duration = event.endDate
    ? daysBetween(startDate, endDate)
    : daysBetween(startDate, new Date());

  const baseLeft = startOffset * pixelsPerDay;
  const baseWidth = Math.max(duration * pixelsPerDay, 20);

  const left = tempPosition?.left ?? baseLeft;
  const width = tempPosition?.width ?? baseWidth;

  const isGoal = isFuture(event.startDate);
  const color = getCategoryColor(event.category);
  const isOngoing = !event.endDate && !isGoal;
  const top = EVENT_GAP + row * (EVENT_HEIGHT + EVENT_GAP);

  const getClientX = (e: MouseEvent | TouchEvent): number => {
    if ('touches' in e) {
      return e.touches[0]?.clientX ?? e.changedTouches[0]?.clientX ?? 0;
    }
    return e.clientX;
  };

  const handleDragStart = useCallback((e: React.MouseEvent | React.TouchEvent, mode: DragMode) => {
    e.stopPropagation();
    e.preventDefault();

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;

    dragStartRef.current = {
      x: clientX,
      originalLeft: baseLeft,
      originalWidth: baseWidth,
    };

    setDragMode(mode);
  }, [baseLeft, baseWidth]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Check if clicking on resize handles
    const rect = elementRef.current?.getBoundingClientRect();
    if (!rect) return;

    const clickX = e.clientX - rect.left;
    const handleWidth = 12;

    if (clickX < handleWidth && event.endDate) {
      handleDragStart(e, 'resize-start');
    } else if (clickX > rect.width - handleWidth && event.endDate) {
      handleDragStart(e, 'resize-end');
    } else {
      handleDragStart(e, 'move');
    }
  }, [handleDragStart, event.endDate]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const rect = elementRef.current?.getBoundingClientRect();
    if (!rect) return;

    const touch = e.touches[0];
    const clickX = touch.clientX - rect.left;
    const handleWidth = 20; // Larger for touch

    if (clickX < handleWidth && event.endDate) {
      handleDragStart(e, 'resize-start');
    } else if (clickX > rect.width - handleWidth && event.endDate) {
      handleDragStart(e, 'resize-end');
    } else {
      handleDragStart(e, 'move');
    }
  }, [handleDragStart, event.endDate]);

  useEffect(() => {
    if (!dragMode || !dragStartRef.current) return;

    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!dragStartRef.current) return;

      const clientX = getClientX(e);
      const deltaX = clientX - dragStartRef.current.x;
      const { originalLeft, originalWidth } = dragStartRef.current;

      if (dragMode === 'move') {
        setTempPosition({
          left: originalLeft + deltaX,
          width: originalWidth,
        });
      } else if (dragMode === 'resize-start') {
        const newLeft = originalLeft + deltaX;
        const newWidth = Math.max(originalWidth - deltaX, 20);
        setTempPosition({ left: newLeft, width: newWidth });
      } else if (dragMode === 'resize-end') {
        const newWidth = Math.max(originalWidth + deltaX, 20);
        setTempPosition({ left: originalLeft, width: newWidth });
      }
    };

    const handleEnd = () => {
      if (!dragStartRef.current) {
        setDragMode(null);
        setTempPosition(null);
        return;
      }

      const { originalLeft, originalWidth } = dragStartRef.current;

      // Calculate movement from tempPosition or assume zero if no movement occurred
      const deltaX = tempPosition ? tempPosition.left - originalLeft : 0;
      const widthDelta = tempPosition ? tempPosition.width - originalWidth : 0;

      // Only update if there was meaningful movement (more than 5 pixels)
      if (Math.abs(deltaX) > 5 || Math.abs(widthDelta) > 5) {
        const daysDelta = Math.round(deltaX / pixelsPerDay);

        if (dragMode === 'move') {
          const newStartDate = addDays(startDate, daysDelta);
          const updates: { startDate: string; endDate?: string } = {
            startDate: formatDate(newStartDate),
          };

          if (event.endDate) {
            const originalEndDate = parseDate(event.endDate);
            updates.endDate = formatDate(addDays(originalEndDate, daysDelta));
          }

          onEventUpdate(event.id, updates);
        } else if (dragMode === 'resize-start' && event.endDate) {
          const newStartDate = addDays(startDate, daysDelta);
          // Don't allow start to go past end
          const endDateObj = parseDate(event.endDate);
          if (newStartDate < endDateObj) {
            onEventUpdate(event.id, { startDate: formatDate(newStartDate) });
          }
        } else if (dragMode === 'resize-end' && event.endDate) {
          const widthDays = Math.round(widthDelta / pixelsPerDay);
          const originalEndDate = parseDate(event.endDate);
          const newEndDate = addDays(originalEndDate, widthDays);
          // Don't allow end to go before start
          if (newEndDate > startDate) {
            onEventUpdate(event.id, { endDate: formatDate(newEndDate) });
          }
        }
      } else {
        // It was a click, not a drag - open the edit form
        onClick(event);
      }

      setDragMode(null);
      setTempPosition(null);
      dragStartRef.current = null;
    };

    document.addEventListener('mousemove', handleMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleMove, { passive: false });
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [dragMode, tempPosition, pixelsPerDay, startDate, event, onEventUpdate, onClick]);

  return (
    <div
      ref={elementRef}
      className={`timeline-event ${isGoal ? 'is-goal' : ''} ${isOngoing ? 'is-ongoing' : ''} ${dragMode ? 'is-dragging' : ''} ${event.endDate ? 'is-resizable' : ''}`}
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${EVENT_HEIGHT}px`,
        backgroundColor: color,
        cursor: dragMode === 'move' ? 'grabbing' : dragMode ? 'ew-resize' : 'grab',
      }}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      title={event.title}
    >
      {event.endDate && <div className="resize-handle resize-handle-left" />}
      <span className="timeline-event-title">{event.title}</span>
      {event.endDate && <div className="resize-handle resize-handle-right" />}
    </div>
  );
}
