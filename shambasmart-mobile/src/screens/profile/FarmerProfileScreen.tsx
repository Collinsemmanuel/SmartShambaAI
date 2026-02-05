import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import FarmerIdCard from '../../components/FarmerIdCard';
import {
  calculateProfileCompletion,
  getCompletionStatus,
} from '../../utils/profileCompletion';

const FarmerProfileScreen = () => {
  const { farmer, signOut, isLoading } = useAuthStore();
  const completion = farmer ? calculateProfileCompletion(farmer) : null;

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to log out');
            }
          },
        },
      ]
    );
  };

  if (!farmer) {
    return (
      <View style={styles.container}>
        <Text>No profile found</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>My Profile</Text>
          <Text style={styles.subtitle}>Your Agricultural Passport</Text>
        </View>

        {/* Farmer ID Card */}
        <FarmerIdCard farmer={farmer} />

        {/* Profile Completion */}
        {completion && completion.percentage < 100 && (
          <View style={styles.completionSection}>
            <Text style={styles.sectionTitle}>
              {getCompletionStatus(completion.percentage)}
            </Text>
            <Text style={styles.sectionSubtitle}>
              Complete your profile to unlock all features
            </Text>
            {completion.missing_fields.length > 0 && (
              <View style={styles.missingFields}>
                {completion.missing_fields.map((field, index) => (
                  <Text key={index} style={styles.missingField}>
                    • {field}
                  </Text>
                ))}
              </View>
            )}
            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editButtonText}>Complete Profile</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Farm Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{farmer.farm_size_acres || 0}</Text>
              <Text style={styles.statLabel}>Acres</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{farmer.crops?.length || 0}</Text>
              <Text style={styles.statLabel}>Crops</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{farmer.livestock?.length || 0}</Text>
              <Text style={styles.statLabel}>Livestock</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{farmer.years_farming || 0}</Text>
              <Text style={styles.statLabel}>Years</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Language Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.logoutButton]}
            onPress={handleLogout}
            disabled={isLoading}
          >
            <Text style={[styles.actionButtonText, styles.logoutText]}>
              Log Out
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF5',
  },
  header: {
    padding: 24,
    paddingBottom: 0,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  completionSection: {
    margin: 16,
    padding: 16,
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  missingFields: {
    marginTop: 12,
  },
  missingField: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 4,
  },
  editButton: {
    backgroundColor: '#F59E0B',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  editButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statsSection: {
    margin: 16,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    marginTop: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  actionsSection: {
    margin: 16,
    marginTop: 0,
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  actionButtonText: {
    fontSize: 16,
    color: '#1A1A1A',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
  },
  logoutText: {
    color: '#DC2626',
  },
});

export default FarmerProfileScreen;
