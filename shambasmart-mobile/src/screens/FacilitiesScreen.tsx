import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { FacilitiesScreenProps } from '../navigation/types';
import WebViewComponent from '../components/WebView';
import { useWebViewBridge } from '../hooks/useWebViewBridge';

const FacilitiesScreen: React.FC<FacilitiesScreenProps> = () => {
  // Bridge integration for facility-specific actions
  const handleBridgeReady = useCallback(() => {
    console.log('FacilitiesScreen: Bridge is ready');
  }, []);

  const handleBridgeError = useCallback((error: any) => {
    console.error('FacilitiesScreen: Bridge error:', error);
  }, []);

  const handleMenuPress = useCallback(() => {
    console.log('FacilitiesScreen: Menu pressed');
    // TODO: Implement menu functionality (facility types, filters, map view, etc.)
  }, []);

  // Send facility-specific data to WebView when it loads
  const handleFacilitiesLoad = useCallback(() => {
    // This would be called when WebView loads the facilities section
    const facilityData = {
      section: 'facilities',
      filters: {
        type: 'all', // Would come from user preferences
        location: 'current', // Would use device location
        radius: 50, // km
      },
      userPreferences: {
        language: 'en',
        preferredTypes: ['suppliers', 'storage'], // User's preferred facility types
      },
    };
    
    console.log('FacilitiesScreen: Sending facility data to WebView:', facilityData);
    // The WebView component will handle sending bridge messages when ready
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <WebViewComponent
        url={`${process.env.EXPO_PUBLIC_WEB_URL || "https://shambasmart-web.vercel.app"}/facilities`}
        showControls={true}
        showNativeHeader={true}
        headerTitle="Facilities"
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

export default FacilitiesScreen;