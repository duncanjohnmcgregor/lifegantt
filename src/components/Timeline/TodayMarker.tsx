import { daysBetween } from '../../utils/dateUtils';
import './Timeline.css';

interface TodayMarkerProps {
  timelineStart: Date;
  pixelsPerDay: number;
}

export function TodayMarker({ timelineStart, pixelsPerDay }: TodayMarkerProps) {
  const today = new Date();
  const position = daysBetween(timelineStart, today) * pixelsPerDay;

  return (
    <div className="today-marker" style={{ left: `${position}px` }}>
      <div className="today-marker-line" />
      <div className="today-marker-label">Today</div>
    </div>
  );
}
