// Database models and types for ShambaSmart Mobile App

// Re-export farmer types
export * from './farmer';

export interface User {
  id: string;
  phone: string;
  name?: string;
  language: "en" | "sw";
  profileName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  userId: string;
  content: string;
  type: "text" | "image" | "voice";
  direction: "incoming" | "outgoing";
  timestamp: string;
  status: "sending" | "sent" | "delivered" | "failed";
  synced: boolean; // Whether synced with server
  metadata?: {
    imageUri?: string;
    voiceUri?: string;
    duration?: number;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
}

export interface CachedResponse {
  id: string;
  query: string;
  response: string;
  category: "weather" | "market" | "advice" | "general";
  language: "en" | "sw";
  timestamp: string;
  expiresAt: string;
  hitCount: number;
}

export interface OfflineQueue {
  id: string;
  type: "message" | "user_update" | "analytics";
  payload: any;
  createdAt: string;
  retryCount: number;
  lastRetry?: string;
}

export interface CachedContent {
  id: string;
  type: "course" | "facility" | "advice";
  data: any; // JSON data
  timestamp: string;
  expiresAt: string;
  version: number;
}

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  type: "wifi" | "cellular" | "none";
  strength?: number;
}

export interface AppSettings {
  userId?: string;
  language: "en" | "sw";
  notifications: {
    enabled: boolean;
    weather: boolean;
    market: boolean;
    advice: boolean;
  };
  offline: {
    maxCacheSize: number; // MB
    autoDownload: boolean;
    wifiOnly: boolean;
  };
  chat: {
    textSize: "small" | "medium" | "large";
    voiceInput: boolean;
    autoPlayVoice: boolean;
  };
}

// API Request/Response Types
export interface ChatRequest {
  message: string;
  userId: string;
  language: "en" | "sw";
  metadata?: {
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    imageUri?: string;
  };
}

export interface ChatResponse {
  message: string;
  timestamp: string;
  type: "text" | "advice" | "weather" | "market";
  metadata?: {
    location?: string;
    temperature?: number;
    crops?: Array<{
      name: string;
      price: number;
      trend: "up" | "down" | "stable";
    }>;
  };
}

// Course and Facility Types (from backend)
export interface Course {
  id: string;
  title: string;
  description: string;
  slug: string;
  category: string;
  level: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  modules?: Module[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  order: number;
  courseId: string;
  lessons?: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  content: string;
  type: "text" | "video" | "audio" | "quiz";
  order: number;
  moduleId: string;
  duration?: number;
  completed?: boolean;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  type: string;
  status: "active" | "inactive" | "maintenance";
  coordinates: {
    latitude: number;
    longitude: number;
  };
  ward: string;
  subCounty: string;
  services?: string[];
  images?: string[];
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

// Navigation Types
export type RootStackParamList = {
  Home: undefined;
  Chat: { userId?: string };
  Courses: undefined;
  Facilities: undefined;
  Settings: undefined;
  Profile: undefined;
  CourseDetail: { courseId: string };
  FacilityDetail: { facilityId: string };
  ChatDetail: { userId: string };
};

export type TabParamList = {
  Home: undefined;
  Chat: undefined;
  Courses: undefined;
  Map: undefined;
  Settings: undefined;
};

// Store Types
export interface AppState {
  user: User | null;
  messages: Message[];
  networkStatus: NetworkStatus;
  settings: AppSettings;
  isLoading: boolean;
  error: AppError | null;
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  isConnected: boolean;
  pendingCount: number;
}

export interface OfflineState {
  isOnline: boolean;
  queuedItems: OfflineQueue[];
  cacheSize: number;
  lastSync: string | null;
}
