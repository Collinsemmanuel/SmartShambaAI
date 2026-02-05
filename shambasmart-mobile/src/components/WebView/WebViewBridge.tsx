/**
 * WebView Bridge Utility Class
 * 
 * Manages bidirectional communication between React Native and WebView
 * with message queuing, type safety, and error handling
 */

import { 
  WebViewMessage, 
  BridgeConfig, 
  BridgeState, 
  BridgeEventHandlers,
  MessageHandler,
  CreateMessageOptions,
  ResponseMessage,
  BridgeInitOptions,
  MESSAGE_TYPES,
  DEFAULT_BRIDGE_CONFIG,
  isReadyMessage,
  isNavigationMessage,
  isErrorMessage,
  isNativeActionMessage,
} from './WebViewBridge.types';

export class WebViewBridge {
  private config: Required<BridgeConfig>;
  private state: BridgeState;
  private handlers: BridgeEventHandlers;
  private webViewRef: any;
  private queueTimer: ReturnType<typeof setInterval> | null = null;
  private messageIdCounter: number = 0;

  constructor(options: BridgeInitOptions = {}) {
    this.config = { ...DEFAULT_BRIDGE_CONFIG, ...options };
    this.state = this.getInitialState();
    this.handlers = {};
    this.webViewRef = options.webViewRef || null;

    // Set up default handlers
    this.setupDefaultHandlers();

    // Start queue processing timer
    this.startQueueProcessor();

    if (this.config.debug) {
      console.log('[WebViewBridge] Initialized with config:', this.config);
    }
  }

  /**
   * Get initial bridge state
   */
  private getInitialState(): BridgeState {
    return {
      isReady: false,
      isConnected: false,
      messageQueue: [],
      lastError: null,
      messageHandlers: new Map(),
    };
  }

  /**
   * Set up default message handlers
   */
  private setupDefaultHandlers(): void {
    this.addHandler(MESSAGE_TYPES.READY, this.handleReadyMessage.bind(this));
    this.addHandler(MESSAGE_TYPES.NAVIGATION, this.handleNavigationMessage.bind(this));
    this.addHandler(MESSAGE_TYPES.ERROR, this.handleErrorMessage.bind(this));
    this.addHandler(MESSAGE_TYPES.NATIVE_ACTION, this.handleNativeActionMessage.bind(this));
  }

  /**
   * Start the queue processing timer
   */
  private startQueueProcessor(): void {
    if (this.queueTimer) {
      clearInterval(this.queueTimer);
    }

    this.queueTimer = setInterval(() => {
      this.processMessageQueue();
    }, 100); // Process queue every 100ms
  }

  /**
   * Process queued messages
   */
  private processMessageQueue(): void {
    if (!this.state.isReady || this.state.messageQueue.length === 0) {
      return;
    }

    const now = Date.now();
    const messages: WebViewMessage[] = [];
    const expired: WebViewMessage[] = [];

    // Separate valid and expired messages
    for (const message of this.state.messageQueue) {
      const age = now - message.timestamp;
      if (age > this.config.queueTimeout) {
        expired.push(message);
      } else {
        messages.push(message);
      }
    }

    // Log expired messages if debug mode
    if (expired.length > 0 && this.config.debug) {
      console.warn(`[WebViewBridge] Discarded ${expired.length} expired messages`);
    }

    // Update queue with only valid messages
    this.state.messageQueue = messages;

    // Send valid messages
    for (const message of messages) {
      this.sendMessageToWebView(message);
    }
  }

  /**
   * Send message to WebView
   */
  private sendMessageToWebView(message: WebViewMessage): void {
    if (!this.webViewRef) {
      if (this.config.debug) {
        console.warn('[WebViewBridge] No WebView reference available');
      }
      return;
    }

    try {
      const script = `
        if (window.__WebViewBridge__) {
          window.__WebViewBridge__.receiveMessage(${JSON.stringify(message)});
        }
      `;
      
      this.webViewRef.injectJavaScript(script);

      if (this.config.logMessages) {
        console.log('[WebViewBridge] Sent message:', message);
      }
    } catch (error) {
      console.error('[WebViewBridge] Failed to send message:', error);
      this.handleError({
        code: 'SEND_FAILED',
        message: 'Failed to send message to WebView',
        details: error,
        source: 'native',
      });
    }
  }

  /**
   * Generate unique message ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${++this.messageIdCounter}`;
  }

  /**
   * Create a message with proper structure
   */
  private createMessage<T>(
    type: string, 
    data: T, 
    options: CreateMessageOptions = {}
  ): WebViewMessage<T> {
    return {
      type,
      data,
      timestamp: Date.now(),
      id: options.id || this.generateMessageId(),
      ...options,
    };
  }

  /**
   * Validate message structure
   */
  private validateMessage(message: WebViewMessage): boolean {
    if (!this.config.validateMessages) {
      return true;
    }

    return (
      typeof message.type === 'string' &&
      typeof message.timestamp === 'number' &&
      message.data !== undefined
    );
  }

  /**
   * Handle error
   */
  private handleError(error: any): void {
    const errorMessage: WebViewMessage = this.createMessage(
      MESSAGE_TYPES.ERROR,
      {
        code: error.code || 'UNKNOWN_ERROR',
        message: error.message || 'An unknown error occurred',
        details: error.details,
        source: 'native',
      }
    );

    this.state.lastError = errorMessage.data;
    
    if (this.handlers.onError) {
      this.handlers.onError(errorMessage);
    }

    if (this.config.debug) {
      console.error('[WebViewBridge] Error:', errorMessage);
    }
  }

  /**
   * Default message handlers
   */
  private handleReadyMessage(message: WebViewMessage): void {
    if (this.config.debug) {
      console.log('[WebViewBridge] Received ready message:', message);
    }

    this.state.isReady = true;
    this.state.isConnected = true;

    if (this.handlers.onReady) {
      this.handlers.onReady(message);
    }

    if (this.handlers.onConnect) {
      this.handlers.onConnect();
    }
  }

  private handleNavigationMessage(message: WebViewMessage): void {
    if (this.config.debug) {
      console.log('[WebViewBridge] Received navigation message:', message);
    }

    if (this.handlers.onNavigation) {
      this.handlers.onNavigation(message);
    }
  }

  private handleErrorMessage(message: WebViewMessage): void {
    if (this.config.debug) {
      console.error('[WebViewBridge] Received error message:', message);
    }

    this.state.lastError = message.data;

    if (this.handlers.onError) {
      this.handlers.onError(message);
    }
  }

  private handleNativeActionMessage(message: WebViewMessage): void {
    if (this.config.debug) {
      console.log('[WebViewBridge] Received native action message:', message);
    }

    if (this.handlers.onNativeAction) {
      this.handlers.onNativeAction(message);
    }
  }

  /**
   * Public API Methods
   */

  /**
   * Send a message to the WebView
   */
  public sendMessage<T>(type: string, data: T, options: CreateMessageOptions = {}): void {
    const message = this.createMessage(type, data, options);

    if (!this.validateMessage(message)) {
      this.handleError({
        code: 'INVALID_MESSAGE',
        message: 'Message validation failed',
        details: message,
        source: 'native',
      });
      return;
    }

    if (this.state.isReady) {
      this.sendMessageToWebView(message);
    } else {
      // Queue message if WebView is not ready
      if (this.state.messageQueue.length >= this.config.maxQueueSize) {
        // Remove oldest message if queue is full
        this.state.messageQueue.shift();
        if (this.config.debug) {
          console.warn('[WebViewBridge] Message queue full, removed oldest message');
        }
      }

      this.state.messageQueue.push(message);

      if (this.config.debug) {
        console.log('[WebViewBridge] Queued message:', message);
      }
    }
  }

  /**
   * Handle incoming message from WebView
   */
  public handleMessage(message: WebViewMessage): void {
    if (!this.validateMessage(message)) {
      this.handleError({
        code: 'INVALID_MESSAGE',
        message: 'Incoming message validation failed',
        details: message,
        source: 'webview',
      });
      return;
    }

    if (this.config.logMessages) {
      console.log('[WebViewBridge] Received message:', message);
    }

    // Call general message handler
    if (this.handlers.onMessage) {
      this.handlers.onMessage(message);
    }

    // Route to specific handlers
    const handlers = this.state.messageHandlers.get(message.type) || [];
    handlers.forEach(handler => {
      try {
        handler(message);
      } catch (error) {
        console.error('[WebViewBridge] Handler error:', error);
      }
    });
  }

  /**
   * Add message handler for specific type
   */
  public addHandler<T>(type: string, handler: MessageHandler<T>): void {
    if (!this.state.messageHandlers.has(type)) {
      this.state.messageHandlers.set(type, []);
    }
    
    this.state.messageHandlers.get(type)!.push(handler);

    if (this.config.debug) {
      console.log(`[WebViewBridge] Added handler for type: ${type}`);
    }
  }

  /**
   * Remove message handler
   */
  public removeHandler<T>(type: string, handler: MessageHandler<T>): void {
    const handlers = this.state.messageHandlers.get(type) || [];
    const index = handlers.indexOf(handler);
    
    if (index > -1) {
      handlers.splice(index, 1);
      
      if (handlers.length === 0) {
        this.state.messageHandlers.delete(type);
      }
    }

    if (this.config.debug) {
      console.log(`[WebViewBridge] Removed handler for type: ${type}`);
    }
  }

  /**
   * Set event handlers
   */
  public setEventHandlers(handlers: BridgeEventHandlers): void {
    this.handlers = { ...this.handlers, ...handlers };
  }

  /**
   * Set WebView reference
   */
  public setWebViewRef(webViewRef: any): void {
    this.webViewRef = webViewRef;
    
    if (this.config.debug) {
      console.log('[WebViewBridge] WebView reference set');
    }
  }

  /**
   * Send ready message to WebView
   */
  public sendReady(): void {
    this.sendMessage(MESSAGE_TYPES.READY, { source: 'native' });
  }

  /**
   * Send navigation message to WebView
   */
  public navigate(url: string, options?: any): void {
    this.sendMessage(MESSAGE_TYPES.NAVIGATION, { url, options });
  }

  /**
   * Send error message to WebView
   */
  public sendError(code: string, message: string, details?: any): void {
    this.sendMessage(MESSAGE_TYPES.ERROR, { code, message, details, source: 'native' });
  }

  /**
   * Get current bridge state
   */
  public getState(): BridgeState {
    return { ...this.state };
  }

  /**
   * Check if bridge is ready
   */
  public isReady(): boolean {
    return this.state.isReady;
  }

  /**
   * Check if bridge is connected
   */
  public isConnected(): boolean {
    return this.state.isConnected;
  }

  /**
   * Get last error
   */
  public getLastError(): any {
    return this.state.lastError;
  }

  /**
   * Clear message queue
   */
  public clearQueue(): void {
    this.state.messageQueue = [];
    
    if (this.config.debug) {
      console.log('[WebViewBridge] Message queue cleared');
    }
  }

  /**
   * Reset bridge state
   */
  public reset(): void {
    this.state = this.getInitialState();
    this.clearQueue();
    
    if (this.config.debug) {
      console.log('[WebViewBridge] Bridge reset');
    }
  }

  /**
   * Destroy bridge and clean up resources
   */
  public destroy(): void {
    if (this.queueTimer) {
      clearInterval(this.queueTimer);
      this.queueTimer = null;
    }

    this.reset();
    this.webViewRef = null;
    this.handlers = {};

    if (this.config.debug) {
      console.log('[WebViewBridge] Bridge destroyed');
    }
  }

  /**
   * Get JavaScript code to inject into WebView
   */
  public getWebViewBridgeScript(): string {
    return `
      (function() {
        if (window.__WebViewBridge__) {
          return;
        }

        window.__WebViewBridge__ = {
          messageQueue: [],
          messageHandlers: new Map(),
          
          receiveMessage: function(message) {
            if (this.messageHandlers.has(message.type)) {
              const handlers = this.messageHandlers.get(message.type);
              handlers.forEach(handler => {
                try {
                  handler(message);
                } catch (error) {
                  console.error('[WebViewBridge] Handler error:', error);
                }
              });
            }
          },
          
          sendMessage: function(type, data) {
            const message = {
              type: type,
              data: data,
              timestamp: Date.now(),
              id: 'webview_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
            };
            
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify(message));
            }
          },
          
          addHandler: function(type, handler) {
            if (!this.messageHandlers.has(type)) {
              this.messageHandlers.set(type, []);
            }
            this.messageHandlers.get(type).push(handler);
          },
          
          removeHandler: function(type, handler) {
            const handlers = this.messageHandlers.get(type) || [];
            const index = handlers.indexOf(handler);
            if (index > -1) {
              handlers.splice(index, 1);
              if (handlers.length === 0) {
                this.messageHandlers.delete(type);
              }
            }
          },
          
          sendReady: function() {
            this.sendMessage('ready', { source: 'webview' });
          },
          
          sendNavigation: function(url, options) {
            this.sendMessage('navigation', { url, options });
          },
          
          sendError: function(code, message, details) {
            this.sendMessage('error', { code, message, details, source: 'webview' });
          }
        };

        // Send ready message when bridge is initialized
        setTimeout(function() {
          window.__WebViewBridge__.sendReady();
        }, 100);
      })();
    `;
  }
}

export default WebViewBridge;