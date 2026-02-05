/**
 * useWebViewBridge Hook
 * 
 * Custom React hook for managing WebView bridge communication.
 * Provides bridge state, message handling, and lifecycle management.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { WebView } from 'react-native-webview';
import { 
  BridgeConfig, 
  BridgeState, 
  BridgeEventHandlers,
  MessageHandler,
  WebViewMessage,
  BridgeInitOptions,
} from '../components/WebView/WebViewBridge.types';
import WebViewBridge from '../components/WebView/WebViewBridge';

export interface UseWebViewBridgeOptions extends BridgeConfig {
  // WebView reference will be set automatically
  webViewRef?: React.RefObject<WebView>;
  
  // Auto-inject bridge script when WebView is ready
  autoInject?: boolean;
  
  // Custom event handlers
  onReady?: (message: WebViewMessage) => void;
  onNavigation?: (message: WebViewMessage) => void;
  onError?: (message: WebViewMessage) => void;
  onNativeAction?: (message: WebViewMessage) => void;
  onMessage?: (message: WebViewMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export interface UseWebViewBridgeReturn {
  // Bridge instance
  bridge: WebViewBridge | null;
  
  // Bridge state
  isReady: boolean;
  isConnected: boolean;
  lastError: any;
  messageQueue: WebViewMessage[];
  
  // Bridge actions
  sendMessage: <T>(type: string, data: T, options?: { id?: string; timestamp?: number }) => void;
  sendReady: () => void;
  navigate: (url: string, options?: any) => void;
  sendError: (code: string, message: string, details?: any) => void;
  
  // Message handler management
  addHandler: <T>(type: string, handler: MessageHandler<T>) => void;
  removeHandler: <T>(type: string, handler: MessageHandler<T>) => void;
  
  // Utility methods
  reset: () => void;
  destroy: () => void;
  getState: () => BridgeState;
  
  // WebView ref for direct access
  webViewRef: React.RefObject<WebView>;
  
  // JavaScript injection script
  bridgeScript: string;
}

const DEFAULT_HOOK_CONFIG: Required<Omit<UseWebViewBridgeOptions, 'webViewRef' | keyof BridgeEventHandlers>> = {
  autoInject: true,
  maxQueueSize: 100,
  queueTimeout: 5000,
  debug: __DEV__,
  logMessages: __DEV__,
  javaScriptEnabled: true,
  domStorageEnabled: true,
  allowedOrigins: ['*'],
  validateMessages: true,
};

export function useWebViewBridge(options: UseWebViewBridgeOptions = {}): UseWebViewBridgeReturn {
  // Merge options with defaults
  const config = { ...DEFAULT_HOOK_CONFIG, ...options };
  
  // Create WebView ref if not provided
  const webViewRef = useRef<WebView>(null);
  
  // Bridge instance ref
  const bridgeRef = useRef<WebViewBridge | null>(null);
  
  // State for bridge status
  const [bridgeState, setBridgeState] = useState<BridgeState>({
    isReady: false,
    isConnected: false,
    messageQueue: [],
    lastError: null,
    messageHandlers: new Map(),
  });

  // Create bridge instance on mount
  useEffect(() => {
    const bridgeInitOptions: BridgeInitOptions = {
      ...config,
      webViewRef: webViewRef.current,
    };

    const bridge = new WebViewBridge(bridgeInitOptions);
    bridgeRef.current = bridge;

    // Set up event handlers
    const eventHandlers: BridgeEventHandlers = {
      onReady: config.onReady,
      onNavigation: config.onNavigation,
      onError: config.onError,
      onNativeAction: config.onNativeAction,
      onMessage: config.onMessage,
      onConnect: config.onDisconnect,
      onDisconnect: config.onDisconnect,
    };

    bridge.setEventHandlers(eventHandlers);

    // Set initial state
    setBridgeState(bridge.getState());

    if (config.debug) {
      console.log('[useWebViewBridge] Bridge instance created');
    }

    return () => {
      // Cleanup on unmount
      if (bridgeRef.current) {
        bridgeRef.current.destroy();
        bridgeRef.current = null;
        
        if (config.debug) {
          console.log('[useWebViewBridge] Bridge instance destroyed');
        }
      }
    };
  }, [config]);

  // Update bridge ref when it changes
  useEffect(() => {
    if (bridgeRef.current && webViewRef.current) {
      bridgeRef.current.setWebViewRef(webViewRef.current);
    }
  }, [webViewRef.current]);

  // Update bridge state periodically or when bridge emits events
  useEffect(() => {
    const updateInterval = setInterval(() => {
      if (bridgeRef.current) {
        const currentState = bridgeRef.current.getState();
        setBridgeState(prevState => {
          // Only update if state actually changed
          if (
            prevState.isReady !== currentState.isReady ||
            prevState.isConnected !== currentState.isConnected ||
            prevState.lastError !== currentState.lastError ||
            prevState.messageQueue.length !== currentState.messageQueue.length
          ) {
            return currentState;
          }
          return prevState;
        });
      }
    }, 100); // Update every 100ms

    return () => clearInterval(updateInterval);
  }, []);

  // Bridge action methods
  const sendMessage = useCallback(<T,>(type: string, data: T, options?: { id?: string; timestamp?: number }) => {
    if (bridgeRef.current) {
      bridgeRef.current.sendMessage(type, data, options);
    } else if (config.debug) {
      console.warn('[useWebViewBridge] Bridge not initialized, cannot send message');
    }
  }, [config.debug]);

  const sendReady = useCallback(() => {
    if (bridgeRef.current) {
      bridgeRef.current.sendReady();
    }
  }, []);

  const navigate = useCallback((url: string, options?: any) => {
    if (bridgeRef.current) {
      bridgeRef.current.navigate(url, options);
    }
  }, []);

  const sendError = useCallback((code: string, message: string, details?: any) => {
    if (bridgeRef.current) {
      bridgeRef.current.sendError(code, message, details);
    }
  }, []);

  // Handler management
  const addHandler = useCallback(<T,>(type: string, handler: MessageHandler<T>) => {
    if (bridgeRef.current) {
      bridgeRef.current.addHandler(type, handler);
    }
  }, []);

  const removeHandler = useCallback(<T,>(type: string, handler: MessageHandler<T>) => {
    if (bridgeRef.current) {
      bridgeRef.current.removeHandler(type, handler);
    }
  }, []);

  // Utility methods
  const reset = useCallback(() => {
    if (bridgeRef.current) {
      bridgeRef.current.reset();
      setBridgeState(bridgeRef.current.getState());
    }
  }, []);

  const destroy = useCallback(() => {
    if (bridgeRef.current) {
      bridgeRef.current.destroy();
      bridgeRef.current = null;
      setBridgeState({
        isReady: false,
        isConnected: false,
        messageQueue: [],
        lastError: null,
        messageHandlers: new Map(),
      });
    }
  }, []);

  const getState = useCallback(() => {
    if (bridgeRef.current) {
      return bridgeRef.current.getState();
    }
    return bridgeState;
  }, [bridgeState]);

  // Get bridge script for injection
  const bridgeScript = bridgeRef.current?.getWebViewBridgeScript() || '';

  return {
    bridge: bridgeRef.current,
    isReady: bridgeState.isReady,
    isConnected: bridgeState.isConnected,
    lastError: bridgeState.lastError,
    messageQueue: bridgeState.messageQueue,
    sendMessage,
    sendReady,
    navigate,
    sendError,
    addHandler,
    removeHandler,
    reset,
    destroy,
    getState,
    webViewRef,
    bridgeScript,
  };
}

export default useWebViewBridge;