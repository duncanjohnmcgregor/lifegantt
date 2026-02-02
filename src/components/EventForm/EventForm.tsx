import { useState, useEffect } from 'react';
import { LifeEvent, Category, CATEGORIES } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import './EventForm.css';

interface EventFormProps {
  event?: LifeEvent;
  onSave: (event: Omit<LifeEvent, 'id'>) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export function EventForm({ event, onSave, onDelete, onCancel }: EventFormProps) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [category, setCategory] = useState<Category>(event?.category ?? 'work');
  const [startDate, setStartDate] = useState(event?.startDate ?? formatDate(new Date()));
  const [endDate, setEndDate] = useState(event?.endDate ?? '');
  const [isMilestone, setIsMilestone] = useState(!event?.endDate && !!event);

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description ?? '');
      setCategory(event.category);
      setStartDate(event.startDate);
      setEndDate(event.endDate ?? '');
      setIsMilestone(!event.endDate);
    }
  }, [event]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      startDate,
      endDate: isMilestone ? undefined : endDate || undefined,
    });
  };

  const isEditing = !!event;

  return (
    <form className="event-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label" htmlFor="title">
          Title *
        </label>
        <input
          id="title"
          type="text"
          className="form-input"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="e.g., Started new job"
          required
          autoFocus
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          className="form-input form-textarea"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Optional details..."
          rows={2}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Category</label>
        <div className="category-buttons">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              className={`category-btn ${category === cat.id ? 'selected' : ''}`}
              style={{
                '--cat-color': cat.color,
              } as React.CSSProperties}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group flex-1">
          <label className="form-label" htmlFor="startDate">
            Start Date *
          </label>
          <input
            id="startDate"
            type="date"
            className="form-input"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            required
          />
        </div>

        {!isMilestone && (
          <div className="form-group flex-1">
            <label className="form-label" htmlFor="endDate">
              End Date
            </label>
            <input
              id="endDate"
              type="date"
              className="form-input"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              min={startDate}
            />
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-checkbox">
          <input
            type="checkbox"
            checked={isMilestone}
            onChange={e => setIsMilestone(e.target.checked)}
          />
          <span className="checkmark" />
          <span className="checkbox-label">
            This is ongoing or a single-day milestone
          </span>
        </label>
      </div>

      <div className="form-actions">
        {isEditing && onDelete && (
          <button
            type="button"
            className="form-btn form-btn-delete"
            onClick={onDelete}
          >
            Delete
          </button>
        )}
        <button type="button" className="form-btn form-btn-cancel" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="form-btn form-btn-save">
          {isEditing ? 'Update' : 'Add Event'}
        </button>
      </div>
    </form>
  );
}
