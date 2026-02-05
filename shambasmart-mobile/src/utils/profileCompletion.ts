// Profile completion utility for ShambaSmart Mobile
// Calculates and displays profile completion status with weighted fields

import type { Farmer, ProfileCompletion } from '../types/farmer';

/**
 * Profile fields with their display labels and weights
 * Weight determines importance: 1 = required, 0.5 = optional but recommended
 */
const PROFILE_FIELDS: {
  key: keyof Farmer;
  label: string;
  weight: number;
  isArray?: boolean;
}[] = [
  { key: 'full_name', label: 'Full Name', weight: 1 },
  { key: 'phone', label: 'Phone Number', weight: 1 },
  { key: 'sub_county', label: 'Sub-County', weight: 1 },
  { key: 'farm_size_acres', label: 'Farm Size', weight: 1 },
  { key: 'crops', label: 'Crops', weight: 1, isArray: true },
  { key: 'livestock', label: 'Livestock', weight: 0.5, isArray: true },
  { key: 'years_farming', label: 'Years of Experience', weight: 0.5 },
  { key: 'profile_photo_url', label: 'Profile Photo', weight: 0.5 },
];

/**
 * Calculate profile completion percentage and identify missing fields
 * Uses weighted scoring: required fields (weight 1) count more than optional (weight 0.5)
 */
export const calculateProfileCompletion = (farmer: Farmer | null): ProfileCompletion => {
  if (!farmer) {
    return {
      percentage: 0,
      missing_fields: PROFILE_FIELDS.map((f) => f.label),
    };
  }

  const missing_fields: string[] = [];
  let totalWeight = 0;
  let completedWeight = 0;

  for (const field of PROFILE_FIELDS) {
    totalWeight += field.weight;
    const value = farmer[field.key];

    // Check if field is complete based on type
    const isComplete = field.isArray
      ? Array.isArray(value) && value.length > 0
      : value !== null && value !== undefined && value !== '';

    if (isComplete) {
      completedWeight += field.weight;
    } else {
      missing_fields.push(field.label);
    }
  }

  const percentage = Math.round((completedWeight / totalWeight) * 100);

  return { percentage, missing_fields };
};

/**
 * Get human-readable completion status text
 */
export const getCompletionStatus = (percentage: number): string => {
  if (percentage === 100) return 'Complete';
  if (percentage >= 75) return 'Almost there';
  if (percentage >= 50) return 'Getting started';
  return 'Just beginning';
};

/**
 * Get color for completion progress indicator
 * Uses traffic light colors: red < 50% < amber < 75% < green < 100% = bright green
 */
export const getCompletionColor = (percentage: number): string => {
  if (percentage === 100) return '#22C55E'; // Green (complete)
  if (percentage >= 75) return '#84CC16'; // Lime (almost there)
  if (percentage >= 50) return '#F59E0B'; // Amber (getting started)
  return '#EF4444'; // Red (just beginning)
};

/**
 * Get next action suggestion based on missing fields
 */
export const getNextAction = (missing_fields: string[]): string | null => {
  if (missing_fields.length === 0) return null;

  // Prioritize important missing fields
  const priorityOrder = [
    'Full Name',
    'Phone Number',
    'Sub-County',
    'Farm Size',
    'Crops',
    'Livestock',
    'Years of Experience',
    'Profile Photo',
  ];

  for (const priority of priorityOrder) {
    if (missing_fields.includes(priority)) {
      return `Add your ${priority.toLowerCase()}`;
    }
  }

  return `Complete ${missing_fields[0]}`;
};
