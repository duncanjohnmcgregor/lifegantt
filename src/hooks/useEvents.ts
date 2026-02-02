import { useCallback } from 'react';
import { LifeEvent } from '../types';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'lifegantt-events';

// Sample events for initial demo
const SAMPLE_EVENTS: LifeEvent[] = [
  {
    id: '1',
    title: 'University',
    description: 'Computer Science degree',
    category: 'education',
    startDate: '2015-09-01',
    endDate: '2019-06-30',
  },
  {
    id: '2',
    title: 'First Job at StartupCo',
    description: 'Junior Developer',
    category: 'work',
    startDate: '2019-07-15',
    endDate: '2021-03-01',
  },
  {
    id: '3',
    title: 'Current Company',
    description: 'Senior Developer',
    category: 'work',
    startDate: '2021-04-01',
  },
  {
    id: '4',
    title: 'Japan Trip',
    description: 'Two weeks in Tokyo and Kyoto',
    category: 'travel',
    startDate: '2023-04-01',
    endDate: '2023-04-15',
  },
  {
    id: '5',
    title: 'Dating Sarah',
    category: 'relationships',
    startDate: '2020-06-01',
    endDate: '2022-01-15',
  },
  {
    id: '6',
    title: 'Met Alex',
    category: 'relationships',
    startDate: '2022-08-01',
  },
  {
    id: '7',
    title: 'Dream vacation to New Zealand',
    description: 'Goal: hiking and adventure',
    category: 'travel',
    startDate: '2026-03-01',
    endDate: '2026-03-21',
  },
  {
    id: '8',
    title: 'Get AWS Certification',
    category: 'education',
    startDate: '2025-06-01',
    endDate: '2025-08-01',
  },
];

export function useEvents() {
  const [events, setEvents] = useLocalStorage<LifeEvent[]>(STORAGE_KEY, SAMPLE_EVENTS);

  const addEvent = useCallback((event: Omit<LifeEvent, 'id'>) => {
    const newEvent: LifeEvent = {
      ...event,
      id: crypto.randomUUID(),
    };
    setEvents(prev => [...prev, newEvent]);
    return newEvent;
  }, [setEvents]);

  const updateEvent = useCallback((id: string, updates: Partial<Omit<LifeEvent, 'id'>>) => {
    setEvents(prev =>
      prev.map(event =>
        event.id === id ? { ...event, ...updates } : event
      )
    );
  }, [setEvents]);

  const deleteEvent = useCallback((id: string) => {
    setEvents(prev => prev.filter(event => event.id !== id));
  }, [setEvents]);

  const getEventById = useCallback((id: string): LifeEvent | undefined => {
    return events.find(event => event.id === id);
  }, [events]);

  const getEventsByCategory = useCallback((category: LifeEvent['category']): LifeEvent[] => {
    return events.filter(event => event.category === category);
  }, [events]);

  return {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    getEventById,
    getEventsByCategory,
  };
}
