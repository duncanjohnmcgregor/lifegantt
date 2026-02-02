import { addMonths, addYears, getMonthName, daysBetween } from '../../utils/dateUtils';
import './Timeline.css';

interface TimelineHeaderProps {
  timelineStart: Date;
  timelineEnd: Date;
  pixelsPerDay: number;
}

interface TimeMarker {
  label: string;
  position: number;
  isYear: boolean;
}

export function TimelineHeader({ timelineStart, timelineEnd, pixelsPerDay }: TimelineHeaderProps) {
  const markers: TimeMarker[] = [];

  // Dynamically choose marker density based on zoom level
  const showMonths = pixelsPerDay >= 2;
  const useShortMonths = pixelsPerDay < 8;

  if (!showMonths) {
    // Show years only when zoomed out
    let current = new Date(timelineStart.getFullYear(), 0, 1);
    while (current <= timelineEnd) {
      const position = daysBetween(timelineStart, current) * pixelsPerDay;
      markers.push({
        label: current.getFullYear().toString(),
        position,
        isYear: true,
      });
      current = addYears(current, 1);
    }
  } else {
    // Show months
    let current = new Date(timelineStart.getFullYear(), timelineStart.getMonth(), 1);
    while (current <= timelineEnd) {
      const position = daysBetween(timelineStart, current) * pixelsPerDay;
      const isJanuary = current.getMonth() === 0;
      markers.push({
        label: isJanuary
          ? current.getFullYear().toString()
          : getMonthName(current.getMonth(), useShortMonths),
        position,
        isYear: isJanuary,
      });
      current = addMonths(current, 1);
    }
  }

  return (
    <div className="timeline-header">
      <div className="timeline-header-content">
        {markers.map((marker, index) => (
          <div
            key={index}
            className={`timeline-marker ${marker.isYear ? 'is-year' : ''}`}
            style={{ left: `${marker.position}px` }}
          >
            <span className="timeline-marker-label">{marker.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
