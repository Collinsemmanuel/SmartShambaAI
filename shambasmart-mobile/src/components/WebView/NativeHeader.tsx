import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface NativeHeaderProps {
  title?: string;
  showMenu?: boolean;
  onMenuPress?: () => void;
  style?: ViewStyle;
}

const NativeHeader: React.FC<NativeHeaderProps> = ({
  title = 'ShambaSmart',
  showMenu = true,
  onMenuPress,
  style,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView 
      style={[
        styles.safeArea, 
        { 
          paddingTop: insets.top > 0 ? 0 : 10, // Handle devices with no safe area
        }
      ]}
    >
      <View style={[styles.container, style]}>
        {/* Menu button */}
        {showMenu && (
          <TouchableOpacity 
            style={styles.menuButton}
            onPress={onMenuPress}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Menu"
            accessibilityHint="Open menu options"
          >
            <Ionicons 
              name="menu" 
              size={24} 
              color="#4CAF50" 
            />
          </TouchableOpacity>
        )}

        {/* Title/Logo area */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>Climate-Smart Agriculture</Text>
        </View>

        {/* Placeholder for potential right-side actions */}
        <View style={styles.rightPlaceholder} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 60, // Touch-friendly height
  },
  menuButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
    minHeight: 44, // Minimum touch target
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    marginTop: 2,
    letterSpacing: 0.2,
  },
  rightPlaceholder: {
    minWidth: 44, // Balance with menu button
    minHeight: 44,
  },
});

export default NativeHeader;