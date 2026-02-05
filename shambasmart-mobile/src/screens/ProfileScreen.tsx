import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ProfileScreenProps } from '../navigation/types';
import WebViewComponent from '../components/WebView';
import { useWebViewBridge } from '../hooks/useWebViewBridge';

const ProfileScreen: React.FC<ProfileScreenProps> = () => {
  // Bridge integration for profile-specific actions
  const handleBridgeReady = useCallback(() => {
    console.log('ProfileScreen: Bridge is ready');
  }, []);

  const handleBridgeError = useCallback((error: any) => {
    console.error('ProfileScreen: Bridge error:', error);
  }, []);

  const handleMenuPress = useCallback(() => {
    console.log('ProfileScreen: Menu pressed');
    // TODO: Implement menu functionality (settings, logout, help, etc.)
  }, []);

  // Send profile-specific data to WebView when it loads
  const handleProfileLoad = useCallback(() => {
    // This would be called when WebView loads the profile section
    const profileData = {
      section: 'profile',
      userPreferences: {
        language: 'en',
        notifications: true,
        units: 'metric', // metric vs imperial
        timezone: 'Africa/Nairobi',
      },
      profileSettings: {
        showFarmStats: true,
        showWeatherAlerts: true,
        showMarketPrices: true,
      },
    };
    
    console.log('ProfileScreen: Sending profile data to WebView:', profileData);
    // The WebView component will handle sending bridge messages when ready
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <WebViewComponent
        url={`${process.env.EXPO_PUBLIC_WEB_URL || "https://shambasmart-web.vercel.app"}/profile`}
        showControls={true}
        showNativeHeader={true}
        headerTitle="Profile"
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
    backgroundColor: '#fff',
  },
});

export default ProfileScreen;