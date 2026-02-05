import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuthStore } from './src/stores/authStore';
import { initDatabase } from './src/lib/db';
import RootNavigator from './src/navigation/RootNavigator';

const queryClient = new QueryClient();

function AppContent() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    const init = async () => {
      // Initialize SQLite database
      await initDatabase();
      // Initialize auth (checks session, configures Google Sign-In)
      await initialize();
    };
    init();
  }, []);

  return <RootNavigator />;
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer>
          <StatusBar style="auto" />
          <AppContent />
        </NavigationContainer>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
