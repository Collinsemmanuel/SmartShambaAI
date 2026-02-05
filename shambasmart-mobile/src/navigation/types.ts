/**
 * Navigation type definitions for ShambaSmart Mobile App
 * Following React Navigation v7 patterns
 */

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Define the parameter types for each screen
export type RootStackParamList = {
  Main: undefined;
  // Add stack screens here as needed
};

export type TabParamList = {
  Home: undefined;
  Courses: undefined;
  Facilities: undefined;
  Profile: undefined;
};

// Screen prop types for each navigator
export type HomeScreenProps = BottomTabScreenProps<TabParamList, 'Home'>;
export type CoursesScreenProps = BottomTabScreenProps<TabParamList, 'Courses'>;
export type FacilitiesScreenProps = BottomTabScreenProps<TabParamList, 'Facilities'>;
export type ProfileScreenProps = BottomTabScreenProps<TabParamList, 'Profile'>;

// Stack screen prop types
export type RootStackScreenProps<Screen extends keyof RootStackParamList> = 
  NativeStackScreenProps<RootStackParamList, Screen>;

// Utility types for navigation
export type NavigationProp<T extends keyof TabParamList> = 
  BottomTabScreenProps<TabParamList, T>['navigation'];

export type RouteProp<T extends keyof TabParamList> = 
  BottomTabScreenProps<TabParamList, T>['route'];

// Export common navigation types for convenience
export type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

export type {
  BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';