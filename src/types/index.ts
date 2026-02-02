export type Category = 'work' | 'relationships' | 'travel' | 'education';

export interface LifeEvent {
  id: string;
  title: string;
  description?: string;
  category: Category;
  startDate: string; // ISO date string (YYYY-MM-DD)
  endDate?: string;  // ISO date string, optional for milestones
}

export type ZoomLevel = 'year' | 'month' | 'week';

export interface TimelineState {
  viewStart: Date;
  zoomLevel: ZoomLevel;
}

export const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: 'work', label: 'Work', color: '#4F46E5' },
  { id: 'relationships', label: 'Relationships', color: '#EC4899' },
  { id: 'travel', label: 'Travel', color: '#10B981' },
  { id: 'education', label: 'Education', color: '#F59E0B' },
];

export const getCategoryColor = (category: Category): string => {
  return CATEGORIES.find(c => c.id === category)?.color ?? '#6B7280';
};

export const getCategoryLabel = (category: Category): string => {
  return CATEGORIES.find(c => c.id === category)?.label ?? category;
};
