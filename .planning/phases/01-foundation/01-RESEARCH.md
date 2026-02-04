# Phase 1: Foundation - Research

**Researched:** 2026-02-04
**Domain:** Expo React Native mobile app development with WebView integration
**Confidence:** HIGH

## Summary

Phase 1 focuses on establishing the basic Expo project structure with WebView integration to wrap the existing ShambaSmart web platform. Research shows that Expo SDK 54 is the current stable version with React Native 0.81, providing excellent foundation for WebView-based applications. The project will leverage `react-native-webview` v13.15.0 as the core component for displaying web content within a native app shell.

Key findings indicate that the "default" template from `create-expo-app` provides the optimal starting point with TypeScript, Expo Router, and essential pre-configurations. For Kenyan market targeting Android-first development, Expo's EAS Build system provides streamlined deployment to Google Play Store with proper Android adaptive icons and splash screen support.

**Primary recommendation:** Use Expo SDK 54 with the default template, install react-native-webview, and configure environment variables for multi-environment deployment targeting Android devices with WebView integration.

## Standard Stack

The established libraries/tools for this domain:

### Core

| Library              | Version | Purpose                                    | Why Standard                                                           |
| -------------------- | ------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| Expo SDK             | 54.0.0  | Core framework and development environment | Current stable with React Native 0.81, excellent tooling support       |
| React Native         | 0.81    | Native mobile framework                    | Bundled with Expo SDK 54, battle-tested for production apps            |
| TypeScript           | 5.x     | Type safety and development experience     | Default in Expo templates, prevents runtime errors                     |
| react-native-webview | 13.15.0 | WebView component for web content display  | Officially supported, optimized for Expo, handles caching and security |

### Supporting

| Library            | Version  | Purpose                     | When to Use                                     |
| ------------------ | -------- | --------------------------- | ----------------------------------------------- |
| expo-splash-screen | ~31.0.13 | Splash screen configuration | Required for professional app launch experience |
| expo-constants     | Built-in | Device and app constants    | Access to app configuration and device info     |
| expo-status-bar    | Built-in | Status bar customization    | Consistent UI across Android versions           |

### Alternatives Considered

| Instead of            | Could Use                     | Tradeoff                                                                      |
| --------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| Expo default template | Blank template                | Default includes navigation and TypeScript setup, reducing configuration time |
| react-native-webview  | Custom WebView implementation | Library handles edge cases, security, and platform differences                |

**Installation:**

```bash
# Create new Expo project
npx create-expo-app@latest shambasmart-mobile

# Install WebView library
cd shambasmart-mobile
npx expo install react-native-webview

# Additional packages for Phase 1
npx expo install expo-splash-screen
```

## Architecture Patterns

### Recommended Project Structure

```
shambasmart-mobile/
├── assets/
│   ├── images/          # App icons and splash screens
│   └── fonts/           # Custom fonts (if needed)
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── WebView.tsx     # WebView wrapper component
│   │   └── Loading.tsx     # Loading states
│   ├── hooks/            # Custom React hooks
│   │   └── useWebView.ts  # WebView state management
│   ├── utils/            # Helper functions
│   │   └── constants.ts   # App constants and URLs
│   └── App.tsx           # Main app component
├── app/                  # Expo Router file-based routing
│   └── _layout.tsx       # Root layout with WebView
├── .env                  # Environment variables
├── .env.example          # Environment template
├── app.json              # Expo configuration
├── eas.json              # EAS Build profiles
├── package.json           # Dependencies
└── tsconfig.json         # TypeScript configuration
```

### Pattern 1: WebView Container with Error Handling

**What:** Component that wraps WebView with loading states, error boundaries, and connectivity status
**When to use:** Core app shell for displaying web platform content
**Example:**

```typescript
// Source: https://docs.expo.dev/versions/latest/sdk/webview
import React, { useState, useCallback } from 'react';
import { WebView } from 'react-native-webview';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import Constants from 'expo-constants';

export function WebViewContainer() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setError(nativeEvent.description);
    setIsLoading(false);
  }, []);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  return (
    <View style={styles.container}>
      {isLoading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#0f766e" />
        </View>
      )}
      {error && (
        <View style={styles.error}>
          <Text>Error: {error}</Text>
        </View>
      )}
      <WebView
        style={styles.webView}
        source={{ uri: process.env.EXPO_PUBLIC_WEB_URL }}
        onError={handleError}
        onLoad={handleLoad}
        startInLoadingState={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webView: {
    flex: 1,
  },
  loading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  error: {
    padding: 20,
    backgroundColor: '#ffebee',
  },
});
```

### Anti-Patterns to Avoid

- **Hardcoding URLs:** Use environment variables for different deployment environments
- **Ignoring loading states:** Always show loading indicators during WebView content load
- **No error handling:** Implement proper error boundaries and retry mechanisms
- **Missing offline support:** Consider basic offline messaging even in Phase 1

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem                         | Don't Build                                    | Use Instead                         | Why                                                                  |
| ------------------------------- | ---------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------- |
| App icon generation             | Manual resizing for multiple Android/iOS sizes | Expo CLI with EAS Build             | Handles adaptive icons, Android 13+ themed icons, automatic resizing |
| Splash screen configuration     | Custom native code                             | expo-splash-screen plugin           | Platform-specific optimization, dark mode support, proper sizing     |
| Environment variable management | Custom solution                                | Expo's EXPO*PUBLIC* prefix          | Built-in support, EAS Build integration, security considerations     |
| WebView error states            | Basic error display                            | react-native-webview error handlers | Platform-specific error codes, retry mechanisms, offline detection   |

**Key insight:** Expo's plugin system handles complex platform-specific configurations that would otherwise require native code changes during development.

## Common Pitfalls

### Pitfall 1: Environment Variable Security

**What goes wrong:** Storing sensitive API keys in EXPO*PUBLIC* variables exposes them in the client bundle
**Why it happens:** EXPO*PUBLIC* variables are inlined during build time and visible in the compiled app
**How to avoid:** Only use EXPO*PUBLIC* for non-sensitive URLs and configuration. Use EAS Secrets for sensitive values.
**Warning signs:** API keys visible in bundle analysis tools or browser dev tools

### Pitfall 2: WebView Performance on Low-End Devices

**What goes wrong:** WebView rendering is slow on older Android devices common in Kenyan market
**Why it happens:** Heavy JavaScript execution, large DOM, insufficient caching
**How to avoid:** Enable WebView caching, use hardware acceleration, minimize initial content
**Warning signs:** App startup time > 3 seconds, choppy scrolling

### Pitfall 3: Android Permissions Over-Request

**What goes wrong:** App requests unnecessary permissions, causing user distrust and Play Store rejection
**Why it happens:** Libraries auto-add permissions, developers don't audit AndroidManifest.xml
**How to avoid:** Review android.permissions in app.json, use android.blockedPermissions
**Warning signs:** Permission requests during app launch for basic WebView functionality

### Pitfall 4: Splash Screen Testing Issues

**What goes wrong:** Splash screen doesn't appear correctly in production builds
**Why it happens:** Testing only in Expo Go (shows app icon instead of splash screen)
**How to avoid:** Always test with preview builds, not Expo Go
**Warning signs:** Splash screen works in Expo Go but not in standalone builds

## Code Examples

Verified patterns from official sources:

### Environment Variable Configuration

```typescript
// Source: https://docs.expo.dev/guides/environment-variables/
// .env file
EXPO_PUBLIC_WEB_URL=https://shambasmart.vercel.app
EXPO_PUBLIC_API_BASE_URL=https://api.shambasmart.com

// In component
const webUrl = process.env.EXPO_PUBLIC_WEB_URL;
```

### App Configuration for Android-First

```json
// Source: https://docs.expo.dev/versions/latest/config/app/
{
  "expo": {
    "name": "ShambaSmart",
    "slug": "shambasmart",
    "version": "1.0.0",
    "orientation": "portrait",
    "platforms": ["android", "ios"],
    "android": {
      "package": "com.shambasmart.mobile",
      "versionCode": 1,
      "permissions": [
        "android.permission.INTERNET",
        "android.permission.ACCESS_NETWORK_STATE"
      ]
    },
    "plugins": [
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#0f766e",
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 200
        }
      ]
    ]
  }
}
```

### EAS Build Configuration

```json
// Source: https://docs.expo.dev/build/eas-json/
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "aab"
      }
    }
  }
}
```

## State of the Art

| Old Approach                | Current Approach          | When Changed | Impact                                                     |
| --------------------------- | ------------------------- | ------------ | ---------------------------------------------------------- |
| Manual Android Studio setup | Expo CLI + EAS Build      | SDK 48+      | Simplified deployment, automated signing, faster iteration |
| Custom splash screens       | expo-splash-screen plugin | SDK 50+      | Platform optimization, dark mode support, less code        |
| react-native-config         | EXPO*PUBLIC* variables    | SDK 46+      | Built-in support, better security, EAS integration         |
| Manual icon resizing        | Adaptive icon generation  | SDK 49+      | Android 13+ compatibility, automatic size generation       |

**Deprecated/outdated:**

- **expo-av for video:** Replaced by expo-video and expo-audio
- **Babel plugin for environment variables:** Use built-in EXPO*PUBLIC* prefix instead
- **Manual iOS/Android directory management:** Use Prebuild/Continuous Native Generation instead

## Open Questions

Things that couldn't be fully resolved:

1. **WebView Offline Strategy Complexity**
   - What we know: Basic offline messaging is possible with WebView onLoad and onError handlers
   - What's unclear: Optimal caching strategy for ShambaSmart content (courses, market data) in Phase 1 scope
   - Recommendation: Implement basic offline messaging in Phase 1, defer complex caching to Phase 3

2. **Bundle Size Optimization for Kenyan Market**
   - What we know: Target < 50MB for Play Store, WebView apps tend to be lighter
   - What's unclear: Exact impact of WebView libraries on final bundle size for low-end Android devices
   - Recommendation: Use bundle analyzer in Phase 6, monitor size in each preview build

3. **Push Notification Integration Timing**
   - What we know: expo-notifications is standard solution, requires EAS configuration
   - What's unclear: Whether basic notification setup should be Phase 1 or Phase 4
   - Recommendation: Defer to Phase 4 (Connectivity phase) as per roadmap

## Sources

### Primary (HIGH confidence)

- Expo SDK 54 Documentation - https://docs.expo.dev/versions/latest/ (core framework, configuration)
- react-native-webview v13.15.0 docs - https://docs.expo.dev/versions/latest/sdk/webview (WebView component)
- Environment Variables Guide - https://docs.expo.dev/guides/environment-variables/ (configuration)
- Permissions Guide - https://docs.expo.dev/guides/permissions/ (Android permissions)
- Splash Screen Guide - https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/ (branding)

### Secondary (MEDIUM confidence)

- EAS Build Configuration - https://docs.expo.dev/build/eas-json/ (build profiles)
- create-expo-app Options - https://docs.expo.dev/more/create-expo/ (project setup)
- App Configuration Reference - https://docs.expo.dev/versions/latest/config/app/ (app.json properties)

### Tertiary (LOW confidence)

- Performance Best Practices - websearch results (community articles, not official docs)
- WebView Optimization - websearch results (blog posts, requires verification)

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH - Official Expo documentation and current version verification
- Architecture: HIGH - Based on official templates and documented patterns
- Pitfalls: MEDIUM - Some Android-specific issues from community sources

**Research date:** 2026-02-04
**Valid until:** 30 days (stable framework versions, but verify for any SDK 55 release)
