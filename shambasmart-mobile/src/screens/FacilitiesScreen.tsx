import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { FacilitiesScreenProps } from '../navigation/types';

const FacilitiesScreen: React.FC<FacilitiesScreenProps> = () => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Facilities</Text>
        <Text style={styles.subtitle}>Find Resources</Text>
        <Text style={styles.description}>
          Locate agricultural facilities and services near you
        </Text>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>📍 Input Suppliers</Text>
          <Text style={styles.featureDesc}>Seeds, fertilizers, and equipment</Text>
        </View>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🏪 Storage Centers</Text>
          <Text style={styles.featureDesc}>Post-harvest storage solutions</Text>
        </View>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🚜 Equipment Rental</Text>
          <Text style={styles.featureDesc}>Farm machinery available for hire</Text>
        </View>
        <View style={styles.featureBox}>
          <Text style={styles.featureTitle}>🏥 Veterinary Services</Text>
          <Text style={styles.featureDesc}>Animal health and vaccination centers</Text>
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

export default FacilitiesScreen;