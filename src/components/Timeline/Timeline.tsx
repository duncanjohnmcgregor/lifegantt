import { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import { LifeEvent } from '../../types';
import { getTimelineRange, daysBetween, parseDate } from '../../utils/dateUtils';
import { TimelineHeader } from './TimelineHeader';
import { TimelineEvent } from './TimelineEvent';
import { TodayMarker } from './TodayMarker';
import './Timeline.css';

interface TimelineProps {
  events: LifeEvent[];
  onEventClick: (event: LifeEvent) => void;
  onEventUpdate: (id: string, updates: { startDate?: string; endDate?: string }) => void;
  onAddClick: () => void;
}

// Continuous zoom: min 0.5 px/day, max 30 px/day
const MIN_PIXELS_PER_DAY = 0.5;
const MAX_PIXELS_PER_DAY = 30;

const EVENT_HEIGHT = 36;
const EVENT_GAP = 8;

const getZoomLabel = (ppd: number): string => {
  if (ppd >= 15) return 'week';
  if (ppd >= 3) return 'month';
  return 'year';
};

// Pack events into rows to avoid overlaps
interface LayoutEvent extends LifeEvent {
  row: number;
  leftPx: number;
  widthPx: number;
}

function layoutEvents(events: LifeEvent[], timelineStart: Date, pixelsPerDay: number): LayoutEvent[] {
  // Sort events by start date
  const sorted = [...events].sort((a, b) =>
    parseDate(a.startDate).getTime() - parseDate(b.startDate).getTime()
  );

  const rows: { endPx: number }[] = [];
  const result: LayoutEvent[] = [];

  for (const event of sorted) {
    const startDate = parseDate(event.startDate);
    const endDate = event.endDate ? parseDate(event.endDate) : new Date();

    const startOffset = daysBetween(timelineStart, startDate);
    const duration = event.endDate
      ? daysBetween(startDate, endDate)
      : daysBetween(startDate, new Date());

    const leftPx = startOffset * pixelsPerDay;
    const widthPx = Math.max(duration * pixelsPerDay, 20);
    const rightPx = leftPx + widthPx;

    // Find first row where this event fits (with some padding)
    let rowIndex = rows.findIndex(row => row.endPx + 10 < leftPx);

    if (rowIndex === -1) {
      // Need a new row
      rowIndex = rows.length;
      rows.push({ endPx: rightPx });
    } else {
      // Update the row's end position
      rows[rowIndex].endPx = rightPx;
    }

    result.push({
      ...event,
      row: rowIndex,
      leftPx,
      widthPx,
    });
  }

  return result;
}

export function Timeline({ events, onEventClick, onEventUpdate, onAddClick }: TimelineProps) {
  const [pixelsPerDay, setPixelsPerDay] = useState(4); // Start at month-ish view
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hasInitializedRef = useRef(false);
  const pendingScrollRef = useRef<number | null>(null);

  const { start: timelineStart, end: timelineEnd } = getTimelineRange(events);
  const totalDays = daysBetween(timelineStart, timelineEnd);
  const totalWidth = totalDays * pixelsPerDay;
  const zoomLabel = getZoomLabel(pixelsPerDay);

  // Layout events into rows
  const layoutedEvents = useMemo(
    () => layoutEvents(events, timelineStart, pixelsPerDay),
    [events, timelineStart, pixelsPerDay]
  );

  const numRows = layoutedEvents.length > 0
    ? Math.max(...layoutedEvents.map(e => e.row)) + 1
    : 1;
  const bodyHeight = numRows * (EVENT_HEIGHT + EVENT_GAP) + EVENT_GAP;

  // Scroll to today on mount only
  useEffect(() => {
    if (scrollContainerRef.current && !hasInitializedRef.current) {
      hasInitializedRef.current = true;
      const today = new Date();
      const daysFromStart = daysBetween(timelineStart, today);
      const todayPosition = daysFromStart * pixelsPerDay;
      const containerWidth = scrollContainerRef.current.clientWidth;

      // Center today in the viewport
      scrollContainerRef.current.scrollLeft = todayPosition - containerWidth / 2;
    }
  }, [timelineStart, pixelsPerDay]);

  // Apply pending scroll position synchronously before browser paint
  useLayoutEffect(() => {
    if (pendingScrollRef.current !== null && scrollContainerRef.current) {
      scrollContainerRef.current.scrollLeft = pendingScrollRef.current;
      pendingScrollRef.current = null;
    }
  });

  const zoomAtPoint = useCallback((zoomFactor: number, clientX?: number) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    // Get the point to zoom around (cursor position or center of viewport)
    const rect = container.getBoundingClientRect();
    const viewportX = clientX !== undefined ? clientX - rect.left : rect.width / 2;

    // Calculate which "day" is under the cursor before zoom
    const scrollLeft = container.scrollLeft;
    const dayAtCursor = (scrollLeft + viewportX) / pixelsPerDay;

    // Apply zoom
    const newPixelsPerDay = Math.min(
      MAX_PIXELS_PER_DAY,
      Math.max(MIN_PIXELS_PER_DAY, pixelsPerDay * zoomFactor)
    );

    if (newPixelsPerDay === pixelsPerDay) return;

    // Calculate new scroll position and store it for after render
    const newScrollLeft = dayAtCursor * newPixelsPerDay - viewportX;
    pendingScrollRef.current = newScrollLeft;

    setPixelsPerDay(newPixelsPerDay);
  }, [pixelsPerDay]);

  const handleZoomIn = () => zoomAtPoint(1.5);
  const handleZoomOut = () => zoomAtPoint(1 / 1.5);

  // Handle pinch-to-zoom on trackpad (and ctrl+wheel)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      // Pinch gestures on trackpad report as wheel events with ctrlKey
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();

        // deltaY is negative when zooming in (pinch out), positive when zooming out
        const zoomFactor = 1 - e.deltaY * 0.01;
        zoomAtPoint(zoomFactor, e.clientX);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [zoomAtPoint]);

  const scrollToToday = () => {
    if (scrollContainerRef.current) {
      const today = new Date();
      const daysFromStart = daysBetween(timelineStart, today);
      const todayPosition = daysFromStart * pixelsPerDay;
      const containerWidth = scrollContainerRef.current.clientWidth;

      scrollContainerRef.current.scrollTo({
        left: todayPosition - containerWidth / 2,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="timeline-container">
      <div className="timeline-controls">
        <button className="timeline-btn" onClick={handleZoomOut} disabled={pixelsPerDay <= MIN_PIXELS_PER_DAY}>
          -
        </button>
        <span className="timeline-zoom-label">{zoomLabel}</span>
        <button className="timeline-btn" onClick={handleZoomIn} disabled={pixelsPerDay >= MAX_PIXELS_PER_DAY}>
          +
        </button>
        <button className="timeline-btn timeline-btn-today" onClick={scrollToToday}>
          Today
        </button>
        <button className="timeline-btn timeline-btn-add" onClick={onAddClick}>
          + Add
        </button>
      </div>

      <div className="timeline-scroll-container" ref={scrollContainerRef}>
        <div className="timeline-content" ref={contentRef} style={{ width: `${totalWidth}px` }}>
          <TimelineHeader
            timelineStart={timelineStart}
            timelineEnd={timelineEnd}
            pixelsPerDay={pixelsPerDay}
          />

          <div className="timeline-body timeline-body-unified" style={{ minHeight: `${bodyHeight}px` }}>
            <TodayMarker timelineStart={timelineStart} pixelsPerDay={pixelsPerDay} />

            {layoutedEvents.map(event => (
              <TimelineEvent
                key={event.id}
                event={event}
                timelineStart={timelineStart}
                pixelsPerDay={pixelsPerDay}
                onClick={onEventClick}
                onEventUpdate={onEventUpdate}
                row={event.row}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
