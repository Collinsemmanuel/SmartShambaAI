import React, { useState, useCallback, useRef } from 'react';
import { WebViewNavigation } from 'react-native-webview';

export interface WebViewNavigationState {
  canGoBack: boolean;
  canGoForward: boolean;
  loading: boolean;
  error: string | null;
}

export interface WebViewNavigationActions {
  goBack: () => void;
  goForward: () => void;
  reload: () => void;
  handleNavigationStateChange: (navState: WebViewNavigation) => void;
  handleLoadStart: () => void;
  handleLoadEnd: () => void;
  handleError: (error: any) => void;
}

export const useWebViewNavigation = () => {
  const webViewRef = useRef<any>(null);
  const [navigationState, setNavigationState] = useState<WebViewNavigationState>({
    canGoBack: false,
    canGoForward: false,
    loading: true,
    error: null,
  });

  const handleNavigationStateChange = useCallback((navState: WebViewNavigation) => {
    setNavigationState(prev => ({
      ...prev,
      canGoBack: navState.canGoBack,
      canGoForward: navState.canGoForward,
      loading: navState.loading,
    }));
  }, []);

  const handleLoadStart = useCallback(() => {
    setNavigationState(prev => ({
      ...prev,
      loading: true,
      error: null,
    }));
  }, []);

  const handleLoadEnd = useCallback(() => {
    setNavigationState(prev => ({
      ...prev,
      loading: false,
    }));
  }, []);

  const handleError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setNavigationState(prev => ({
      ...prev,
      loading: false,
      error: nativeEvent.description || 'An error occurred while loading the page',
    }));
  }, []);

  const goBack = useCallback(() => {
    if (webViewRef.current && navigationState.canGoBack) {
      webViewRef.current.goBack();
    }
  }, [navigationState.canGoBack]);

  const goForward = useCallback(() => {
    if (webViewRef.current && navigationState.canGoForward) {
      webViewRef.current.goForward();
    }
  }, [navigationState.canGoForward]);

  const reload = useCallback(() => {
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  }, []);

  return {
    webViewRef,
    navigationState,
    actions: {
      goBack,
      goForward,
      reload,
      handleNavigationStateChange,
      handleLoadStart,
      handleLoadEnd,
      handleError,
    },
  };
};