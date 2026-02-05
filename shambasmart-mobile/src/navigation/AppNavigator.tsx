/**
 * Root Navigation Container for ShambaSmart Mobile App
 * Wraps the entire app navigation structure
 */

import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Linking } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { LinkingOptions } from '@react-navigation/native';

// Import our tab navigator
import TabNavigator from './TabNavigator';
import type { RootStackParamList } from './types';

// Define linking configuration for future deep linking support
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['shambasmart://', 'https://shambasmart.vercel.app'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          Courses: 'courses',
          Facilities: 'facilities',
          Profile: 'profile',
        },
      },
    },
  },
  // Handle incoming links
  async getInitialURL() {
    // Check if app was opened from a deep link
    const url = await Linking.getInitialURL();
    return url;
  },
  // Custom function to handle subscription to deep links
  subscribe(listener) {
    const linkingSubscription = Linking.addEventListener('url', ({ url }) => {
      listener(url);
    });

    return () => {
      linkingSubscription.remove();
    };
  },
};

// Custom theme with our brand colors
const customTheme: any = {
  colors: {
    primary: '#4CAF50', // ShambaSmart brand green
    background: '#ffffff',
    card: '#ffffff',
    text: '#333333',
    border: '#e0e0e0',
    notification: '#FF9800',
  },
  dark: false,
  fonts: {},
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer 
      linking={linking}
      theme={customTheme}
      fallback={<LoadingFallback />}
      documentTitle={{
        formatter: (options, route) =>
          `ShambaSmart - ${route?.name || 'Mobile App'}`,
      }}
    >
      <TabNavigator />
    </NavigationContainer>
  );
};

// Simple loading fallback while navigation initializes
const LoadingFallback: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ShambaSmart</Text>
      <ActivityIndicator 
        size="large" 
        color="#4CAF50"
        style={styles.loader} 
      />
      <Text style={styles.subtitle}>Loading your farming companion...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 16,
  },
  loader: {
    marginTop: 8,
  },
});

export default AppNavigator;