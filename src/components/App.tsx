import { useState } from 'react';
import { LifeEvent } from '../types';
import { useEvents } from '../hooks/useEvents';
import { Timeline } from './Timeline';
import { EventForm, BottomSheet } from './EventForm';

export function App() {
  const { events, addEvent, updateEvent, deleteEvent, getEventById } = useEvents();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  const editingEvent = editingEventId ? getEventById(editingEventId) : undefined;

  const handleEventClick = (event: LifeEvent) => {
    setEditingEventId(event.id);
    setIsFormOpen(true);
  };

  const handleAddClick = () => {
    setEditingEventId(null);
    setIsFormOpen(true);
  };

  const handleSave = (eventData: Omit<LifeEvent, 'id'>) => {
    if (editingEventId) {
      updateEvent(editingEventId, eventData);
    } else {
      addEvent(eventData);
    }
    handleCloseForm();
  };

  const handleDelete = () => {
    if (editingEventId) {
      deleteEvent(editingEventId);
      handleCloseForm();
    }
  };

  const handleEventUpdate = (id: string, updates: { startDate?: string; endDate?: string }) => {
    updateEvent(id, updates);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEventId(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">LifeGantt</h1>
        <p className="app-subtitle">Your life, visualized</p>
      </header>

      <main className="app-main">
        <Timeline
          events={events}
          onEventClick={handleEventClick}
          onEventUpdate={handleEventUpdate}
          onAddClick={handleAddClick}
        />
      </main>

      <BottomSheet
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingEvent ? 'Edit Event' : 'Add Event'}
      >
        <EventForm
          event={editingEvent}
          onSave={handleSave}
          onDelete={editingEvent ? handleDelete : undefined}
          onCancel={handleCloseForm}
        />
      </BottomSheet>
    </div>
  );
}
