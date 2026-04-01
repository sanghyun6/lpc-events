// LPC brand color palette
export const Colors = {
  // Brand
  primary: '#2D5F8A',   // LPC Blue
  accent: '#F5A623',    // Warm gold

  // Backgrounds
  background: '#F8F8F6',
  card: '#FFFFFF',

  // Text
  textPrimary: '#1A1A1A',
  textSecondary: '#6B7280',

  // UI
  border: '#E5E7EB',
  tabBar: '#FFFFFF',
  tabBarActive: '#2D5F8A',
  tabBarInactive: '#9CA3AF',
} as const;

// Category color map
export const CategoryColors: Record<string, string> = {
  academic: '#4A90D9',
  career: '#7B68EE',
  club: '#F5A623',
  sports: '#2ECC71',
  health: '#E74C3C',
  financial: '#1ABC9C',
  other: '#95A5A6',
};
