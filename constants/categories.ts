export interface Category {
  id: string;
  label: string;
  color: string;
}

export const CATEGORIES: Category[] = [
  { id: 'academic',  label: 'Academic',      color: '#4A90D9' },
  { id: 'career',    label: 'Career',        color: '#7B68EE' },
  { id: 'club',      label: 'Club / Social', color: '#F5A623' },
  { id: 'sports',    label: 'Sports',        color: '#2ECC71' },
  { id: 'health',    label: 'Health',        color: '#E74C3C' },
  { id: 'financial', label: 'Financial Aid', color: '#1ABC9C' },
  { id: 'other',     label: 'Other',         color: '#95A5A6' },
];

export const ALL_CATEGORY_IDS = CATEGORIES.map((c) => c.id);
