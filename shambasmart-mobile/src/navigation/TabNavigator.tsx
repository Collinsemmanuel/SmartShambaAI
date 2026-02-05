/**
 * Bottom Tab Navigator for ShambaSmart Mobile App
 * Provides navigation between main app sections
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { 
  Ionicons, 
  MaterialIcons,
  FontAwesome5 
} from '@expo/vector-icons';
import { useTheme } from '@react-navigation/native';

// Import screen components
import HomeScreen from '../screens/HomeScreen';
import CoursesScreen from '../screens/CoursesScreen';
import FacilitiesScreen from '../screens/FacilitiesScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Import types
import type { TabParamList } from './types';

// Create the tab navigator
const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator: React.FC = () => {
  const theme = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap | keyof typeof MaterialIcons.glyphMap | keyof typeof FontAwesome5.glyphMap;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              return <Ionicons name={iconName} size={size} color={color} />;
            
            case 'Courses':
              iconName = 'school';
              return <MaterialIcons name={iconName} size={size} color={color} />;
            
            case 'Facilities':
              iconName = 'warehouse';
              return <FontAwesome5 name={iconName} size={size} color={color} />;
            
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              return <Ionicons name={iconName} size={size} color={color} />;
            
            default:
              return null;
          }
        },
        tabBarActiveTintColor: '#4CAF50', // ShambaSmart brand green
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerShown: false, // No headers for tab screens
        lazy: false, // Load all tabs immediately for better UX
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarLabel: 'Nyumbani', // Home in Swahili
          tabBarAccessibilityLabel: 'Home screen',
        }}
      />
      <Tab.Screen 
        name="Courses" 
        component={CoursesScreen}
        options={{
          tabBarLabel: 'Kozi', // Courses in Swahili
          tabBarAccessibilityLabel: 'Courses screen',
        }}
      />
      <Tab.Screen 
        name="Facilities" 
        component={FacilitiesScreen}
        options={{
          tabBarLabel: 'Vifaa', // Facilities in Swahili
          tabBarAccessibilityLabel: 'Facilities screen',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Akaunti', // Account in Swahili
          tabBarAccessibilityLabel: 'Profile screen',
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;