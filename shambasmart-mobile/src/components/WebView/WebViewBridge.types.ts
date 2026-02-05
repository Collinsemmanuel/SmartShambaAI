/**
 * WebView Bridge Types
 * 
 * TypeScript interfaces for bidirectional communication between React Native and WebView
 */

// Base message interface that all bridge messages must implement
export interface WebViewMessage<T = any> {
  type: string;
  data: T;
  timestamp: number;
  id?: string;
}

// Specific message types
export interface ReadyMessage {
  source: 'webview' | 'native';
}

export interface NavigationMessage {
  url: string;
  title?: string;
  options?: {
    replace?: boolean;
    state?: any;
  };
}

export interface ErrorMessage {
  code: string;
  message: string;
  details?: any;
  source: 'webview' | 'native';
}

export interface NativeActionMessage {
  action: string;
  params?: Record<string, any>;
}

// Message type literals for type safety
export const MESSAGE_TYPES = {
  READY: 'ready',
  NAVIGATION: 'navigation', 
  ERROR: 'error',
  NATIVE_ACTION: 'native_action',
} as const;

export type MessageType = typeof MESSAGE_TYPES[keyof typeof MESSAGE_TYPES];

// Type guards for message validation
export const isReadyMessage = (message: WebViewMessage): message is WebViewMessage<ReadyMessage> => {
  return message.type === MESSAGE_TYPES.READY;
};

export const isNavigationMessage = (message: WebViewMessage): message is WebViewMessage<NavigationMessage> => {
  return message.type === MESSAGE_TYPES.NAVIGATION;
};

export const isErrorMessage = (message: WebViewMessage): message is WebViewMessage<ErrorMessage> => {
  return message.type === MESSAGE_TYPES.ERROR;
};

export const isNativeActionMessage = (message: WebViewMessage): message is WebViewMessage<NativeActionMessage> => {
  return message.type === MESSAGE_TYPES.NATIVE_ACTION;
};

// Bridge configuration options
export interface BridgeConfig {
  // Message queue settings
  maxQueueSize?: number;
  queueTimeout?: number;
  
  // Debug settings
  debug?: boolean;
  logMessages?: boolean;
  
  // WebView settings
  javaScriptEnabled?: boolean;
  domStorageEnabled?: boolean;
  
  // Security settings
  allowedOrigins?: string[];
  validateMessages?: boolean;
}

// Bridge state interface
export interface BridgeState {
  isReady: boolean;
  isConnected: boolean;
  messageQueue: WebViewMessage[];
  lastError: ErrorMessage | null;
  messageHandlers: Map<string, Function[]>;
}

// Event handlers for bridge communication
export interface BridgeEventHandlers {
  onReady?: (message: WebViewMessage<ReadyMessage>) => void;
  onNavigation?: (message: WebViewMessage<NavigationMessage>) => void;
  onError?: (message: WebViewMessage<ErrorMessage>) => void;
  onNativeAction?: (message: WebViewMessage<NativeActionMessage>) => void;
  onMessage?: (message: WebViewMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

// Message handler function type
export type MessageHandler<T = any> = (message: WebViewMessage<T>) => void | Promise<void>;

// Utility types for creating messages
export type CreateMessageOptions = {
  id?: string;
  timestamp?: number;
};

// Response message for bidirectional communication
export interface ResponseMessage<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  originalMessageId: string;
}

// Bridge initialization options
export interface BridgeInitOptions extends BridgeConfig {
  webViewRef?: any;
  onWebViewReady?: () => void;
  autoInject?: boolean;
}

// All types are already exported inline above

// Default configuration
export const DEFAULT_BRIDGE_CONFIG: Required<BridgeConfig> = {
  maxQueueSize: 100,
  queueTimeout: 5000,
  debug: false,
  logMessages: false,
  javaScriptEnabled: true,
  domStorageEnabled: true,
  allowedOrigins: ['*'],
  validateMessages: true,
};