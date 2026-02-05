import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Text,
  Dimensions,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { WebView } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWebViewNavigation } from "../hooks/useWebViewNavigation";
import { useWebViewBridge } from "../hooks/useWebViewBridge";
import WebViewControls from "./WebView/WebViewControls";
import NativeHeader from "./WebView/NativeHeader";
import { WebViewMessage, MESSAGE_TYPES } from "./WebView/WebViewBridge.types";

// Get window dimensions for responsive design
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

interface WebViewComponentProps {
  url?: string;
  showControls?: boolean;
  showNativeHeader?: boolean;
  headerTitle?: string;
  onMenuPress?: () => void;
  onBridgeReady?: () => void;
  onBridgeError?: (error: any) => void;
}

const WebViewComponent: React.FC<WebViewComponentProps> = ({
  url = process.env.EXPO_PUBLIC_WEB_URL || "https://shambasmart-web.vercel.app",
  showControls = true,
  showNativeHeader = false,
  headerTitle = "ShambaSmart",
  onMenuPress,
  onBridgeReady,
  onBridgeError,
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const insets = useSafeAreaInsets();
  
const {
  webViewRef,
  navigationState,
  actions,
} = useWebViewNavigation();

// Initialize WebView bridge
const {
  bridge,
  isReady: bridgeReady,
  isConnected,
  sendMessage,
  sendReady,
  addHandler,
  removeHandler,
  bridgeScript,
} = useWebViewBridge({
  debug: __DEV__,
  logMessages: __DEV__,
  onReady: (message: WebViewMessage) => {
    console.log('WebView bridge ready:', message);
    onBridgeReady?.();
  },
  onNavigation: (message: WebViewMessage) => {
    console.log('Navigation message received:', message);
  },
  onError: (message: WebViewMessage) => {
    console.error('Error message from WebView:', message);
    onBridgeError?.(message.data);
  },
  onNativeAction: (message: WebViewMessage) => {
    console.log('Native action received:', message);
  },
});

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    actions.reload();
    // Simulate refresh completion
    setTimeout(() => setRefreshing(false), 1000);
  }, [actions.reload]);

  const handleError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setError(nativeEvent.description || "Unknown error occurred");
    actions.handleError(syntheticEvent);
  }, [actions.handleError]);

  const handleRetry = useCallback(() => {
    setError(null);
    actions.reload();
  }, [actions.reload]);

  // Inject JavaScript for page load detection
  const pageLoadJavaScript = `
    (function() {
      // Notify React Native when page is fully loaded
      if (document.readyState === 'complete') {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'pageLoaded',
          url: window.location.href,
          title: document.title
        }));
      }
      
      // Listen for page load events
      window.addEventListener('load', function() {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'pageLoaded',
          url: window.location.href,
          title: document.title
        }));
      });
      
      true; // Note: this is required, or you'll sometimes get silent failures
    })();
  `;

  // Combined injected JavaScript (bridge script + page load detection)
  const injectedJavaScript = bridgeScript + pageLoadJavaScript;

  const onMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      
      // Handle page load messages
      if (data.type === 'pageLoaded') {
        // Page fully loaded - can trigger additional actions if needed
        console.log('Page loaded:', data.url);
        
        // Send bridge ready message after page loads
        if (bridge) {
          sendReady();
        }
      }
      
      // Handle bridge messages
      if (bridge && data.type && data.timestamp) {
        bridge.handleMessage(data);
      }
    } catch (error) {
      console.warn('Failed to parse WebView message:', error);
    }
  }, [bridge, sendReady]);

  // Cleanup bridge on unmount
  useEffect(() => {
    return () => {
      if (bridge) {
        console.log('Cleaning up WebView bridge');
        bridge.destroy();
      }
    };
  }, [bridge]);

  // Test bridge communication (for development)
  useEffect(() => {
    if (bridgeReady && __DEV__) {
      // Send test message to WebView
      const timer = setTimeout(() => {
        sendMessage('test', { message: 'Bridge is working!' });
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [bridgeReady, sendMessage]);

  const renderLoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#4CAF50" />
      <Text style={styles.loadingText}>Loading ShambaSmart...</Text>
    </View>
  );

  const renderErrorView = () => (
    <View style={styles.errorContainer}>
      <Text style={styles.errorTitle}>Connection Error</Text>
      <Text style={styles.errorText}>{error}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
      <Text style={styles.errorSubtext}>
        Please check your internet connection and try again.
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {showNativeHeader && (
        <NativeHeader
          title={headerTitle}
          showMenu={!!onMenuPress}
          onMenuPress={onMenuPress}
        />
      )}
      {showControls && (
        <WebViewControls
          canGoBack={navigationState.canGoBack}
          canGoForward={navigationState.canGoForward}
          isLoading={navigationState.loading}
          onGoBack={actions.goBack}
          onGoForward={actions.goForward}
          onReload={actions.reload}
        />
      )}
      
      <WebView
        ref={webViewRef}
        source={{ uri: url }}
        style={styles.webView}
        onNavigationStateChange={actions.handleNavigationStateChange}
        onLoadStart={actions.handleLoadStart}
        onLoadEnd={actions.handleLoadEnd}
        onError={handleError}
        onMessage={onMessage}
        startInLoadingState={true}
        renderLoading={renderLoadingIndicator}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo={true}
        bounces={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        scalesPageToFit={true}
        showsScrollIndicator={false}
        pullToRefreshEnabled={!showControls} // Only use pull-to-refresh if controls are hidden
        refreshControl={showControls ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#4CAF50"
            colors={['#4CAF50']}
          />
        ) : undefined}
        injectedJavaScript={injectedJavaScript}
        injectedJavaScriptBeforeContentLoaded={injectedJavaScript}
      />

      {error && renderErrorView()}
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#fff",
    },
    webView: {
      flex: 1,
      width: '100%',
      height: '100%',
    },
    loadingContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#f5f5f5",
      zIndex: 1,
    },
    loadingText: {
      marginTop: 16,
      fontSize: 16,
      color: "#666",
      fontFamily: "System",
    },
    errorContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#fff",
      paddingHorizontal: 32,
    },
    errorTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: "#333",
      marginBottom: 8,
    },
    errorText: {
      fontSize: 14,
      color: "#666",
      textAlign: "center",
      marginBottom: 16,
    },
    errorSubtext: {
      fontSize: 12,
      color: "#999",
      textAlign: "center",
      marginTop: 16,
    },
    retryButton: {
      backgroundColor: "#4CAF50",
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
      marginBottom: 16,
    },
    retryButtonText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "600",
    },
  });

export default WebViewComponent;
