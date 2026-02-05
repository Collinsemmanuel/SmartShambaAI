import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CoursesScreenProps } from '../navigation/types';

const CoursesScreen: React.FC<CoursesScreenProps> = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Courses</Text>
        <Text style={styles.subtitle}>Learn & Grow</Text>
        <Text style={styles.description}>
          Access agricultural courses and training materials
        </Text>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🌱 Crop Management</Text>
          <Text style={styles.featureDesc}>Best practices for sustainable farming</Text>
        </View>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>💧 Water Conservation</Text>
          <Text style={styles.featureDesc}>Smart irrigation techniques</Text>
        </View>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🐛 Pest Control</Text>
          <Text style={styles.featureDesc}>Integrated pest management</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    lineHeight: 24,
  },
  featureBox: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  featureDesc: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default CoursesScreen;