import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { farmerExists } from '../services/farmer';
import AuthNavigator from './AuthNavigator';
import TabNavigator from './TabNavigator';

const RootNavigator = () => {
  const {
    isAuthenticated,
    isLoading,
    user,
    farmer,
    setFarmer,
    setIsNewUser,
    isNewUser,
  } = useAuthStore();
  const [checkingProfile, setCheckingProfile] = useState(true);

  // Check if authenticated user has a profile
  useEffect(() => {
    const checkFarmerProfile = async () => {
      if (isAuthenticated && user && !farmer) {
        setCheckingProfile(true);
        try {
          const exists = await farmerExists(user.id);
          if (!exists) {
            setIsNewUser(true);
          }
        } catch (error) {
          console.error('Error checking farmer profile:', error);
        } finally {
          setCheckingProfile(false);
        }
      } else {
        setCheckingProfile(false);
      }
    };

    checkFarmerProfile();
  }, [isAuthenticated, user, farmer]);

  // Show loading while checking auth state or profile
  if (isLoading || checkingProfile) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  // Not authenticated → show auth flow (login)
  if (!isAuthenticated) {
    return <AuthNavigator isNewUser={false} />;
  }

  // Authenticated but new user (no profile) → show profile setup
  if (isNewUser || !farmer) {
    return <AuthNavigator isNewUser={true} />;
  }

  // Authenticated with profile → show main app
  return <TabNavigator />;
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAF5',
  },
});

export default RootNavigator;
