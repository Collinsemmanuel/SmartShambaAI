// Login screen for ShambaSmart Mobile
// Displays Google Sign-In button with ShambaSmart branding

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { GoogleSigninButton } from '@react-native-google-signin/google-signin';
import { useAuthStore } from '../../stores/authStore';

const LoginScreen = () => {
  const { signIn, isLoading } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    try {
      await signIn();
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Something went wrong';
      setError(errorMessage);
      Alert.alert('Sign In Error', errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Logo and Branding */}
        <View style={styles.header}>
          <Text style={styles.logo}>🌾</Text>
          <Text style={styles.title}>ShambaSmart</Text>
          <Text style={styles.subtitle}>Your Agricultural Passport</Text>
        </View>

        {/* Value Proposition */}
        <View style={styles.features}>
          <Text style={styles.featureText}>Store your farm details</Text>
          <Text style={styles.featureText}>Book storage facilities</Text>
          <Text style={styles.featureText}>Access farming courses</Text>
          <Text style={styles.featureText}>Connect with your cooperative</Text>
        </View>

        {/* Sign In Button */}
        <View style={styles.signInContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#4CAF50" />
          ) : (
            <GoogleSigninButton
              size={GoogleSigninButton.Size.Wide}
              color={GoogleSigninButton.Color.Light}
              onPress={handleGoogleSignIn}
              disabled={isLoading}
            />
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          By signing in, you agree to our Terms of Service
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF5',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#6B7280',
  },
  features: {
    marginBottom: 48,
    paddingHorizontal: 24,
  },
  featureText: {
    fontSize: 16,
    color: '#4CAF50',
    marginBottom: 12,
    paddingLeft: 8,
  },
  signInContainer: {
    alignItems: 'center',
    minHeight: 60,
  },
  errorText: {
    color: '#EF4444',
    marginTop: 12,
    textAlign: 'center',
  },
  footer: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 24,
  },
});

export default LoginScreen;
