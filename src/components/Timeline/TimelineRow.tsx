import { LifeEvent, Category, getCategoryLabel, getCategoryColor } from '../../types';
import { TimelineEvent } from './TimelineEvent';
import './Timeline.css';

interface TimelineRowProps {
  category: Category;
  events: LifeEvent[];
  timelineStart: Date;
  pixelsPerDay: number;
  onEventClick: (event: LifeEvent) => void;
  onEventUpdate: (id: string, updates: { startDate?: string; endDate?: string }) => void;
}

export function TimelineRow({
  category,
  events,
  timelineStart,
  pixelsPerDay,
  onEventClick,
  onEventUpdate,
}: TimelineRowProps) {
  const categoryEvents = events.filter(e => e.category === category);
  const color = getCategoryColor(category);

  return (
    <div className="timeline-row">
      <div className="timeline-row-label" style={{ borderLeftColor: color }}>
        <span className="timeline-row-label-text">{getCategoryLabel(category)}</span>
      </div>
      <div className="timeline-row-content">
        {categoryEvents.map(event => (
          <TimelineEvent
            key={event.id}
            event={event}
            timelineStart={timelineStart}
            pixelsPerDay={pixelsPerDay}
            onClick={onEventClick}
            onEventUpdate={onEventUpdate}
          />
        ))}
      </div>
    </div>
  );
}
