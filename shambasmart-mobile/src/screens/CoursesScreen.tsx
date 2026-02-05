import React, { useEffect, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CoursesScreenProps } from '../navigation/types';
import WebViewComponent from '../components/WebView';
import { useWebViewBridge } from '../hooks/useWebViewBridge';

const CoursesScreen: React.FC<CoursesScreenProps> = () => {
  // Example bridge integration for course-related actions
  const handleBridgeReady = useCallback(() => {
    console.log('CoursesScreen: Bridge is ready');
  }, []);

  const handleBridgeError = useCallback((error: any) => {
    console.error('CoursesScreen: Bridge error:', error);
  }, []);

  const handleMenuPress = useCallback(() => {
    console.log('CoursesScreen: Menu pressed');
    // TODO: Implement menu functionality (course categories, filters, etc.)
  }, []);

  // Example: Send course-specific data to WebView on mount
  const handleWebViewLoad = useCallback(() => {
    // This would be called when WebView loads
    // Send course preferences or user data to WebView
    const courseData = {
      section: 'courses',
      language: 'en',
      userLevel: 'beginner', // Would come from user profile
    };
    
    console.log('CoursesScreen: Sending course data to WebView:', courseData);
    // The WebView component will handle sending bridge messages when ready
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <WebViewComponent
        url={`${process.env.EXPO_PUBLIC_WEB_URL || "https://shambasmart-web.vercel.app"}/courses`}
        showControls={true}
        showNativeHeader={true}
        headerTitle="Courses"
        onMenuPress={handleMenuPress}
        onBridgeReady={handleBridgeReady}
        onBridgeError={handleBridgeError}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default CoursesScreen;