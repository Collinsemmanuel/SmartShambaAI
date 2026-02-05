// Farmer ID Card Component for ShambaSmart Mobile
// Digital "agricultural passport" with QR code for verification at facilities

import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import type { Farmer } from '../types/farmer';
import {
  calculateProfileCompletion,
  getCompletionColor,
} from '../utils/profileCompletion';

interface FarmerIdCardProps {
  farmer: Farmer;
}

/**
 * Farmer ID Card
 * Displays farmer details with a scannable QR code for verification
 * Used at storage facilities, cooperatives, and equipment rental points
 */
const FarmerIdCard: React.FC<FarmerIdCardProps> = ({ farmer }) => {
  const completion = calculateProfileCompletion(farmer);

  // QR code data: JSON with ID and metadata for verification
  const qrData = JSON.stringify({
    id: farmer.id,
    name: farmer.full_name,
    type: 'shambasmart_farmer',
    sub_county: farmer.sub_county,
  });

  // Extract member year from created_at
  const memberSince = new Date(farmer.created_at).getFullYear();

  // Generate farmer ID: SSM-{year}-{last 5 chars of UUID}
  const farmerId = `SSM-${memberSince}-${farmer.id.slice(-5).toUpperCase()}`;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>SHAMBASMART</Text>
        <Text style={styles.headerSubtext}>Farmer ID Card</Text>
      </View>

      <View style={styles.body}>
        {/* Photo and Info Row */}
        <View style={styles.mainRow}>
          <View style={styles.photoContainer}>
            {farmer.profile_photo_url ? (
              <Image
                source={{ uri: farmer.profile_photo_url }}
                style={styles.photo}
              />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderText}>
                  {farmer.full_name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {farmer.full_name}
            </Text>
            <Text style={styles.location}>
              {farmer.sub_county}, Nakuru
            </Text>
            <Text style={styles.detail}>
              {farmer.farm_size_acres} acres
            </Text>
            {farmer.crops.length > 0 && (
              <Text style={styles.detail} numberOfLines={1}>
                {farmer.crops.slice(0, 3).join(', ')}
                {farmer.crops.length > 3 && ` +${farmer.crops.length - 3}`}
              </Text>
            )}
          </View>
        </View>

        {/* QR Code and ID Row */}
        <View style={styles.qrRow}>
          <View style={styles.qrContainer}>
            <QRCode
              value={qrData}
              size={80}
              backgroundColor="white"
              color="#1A1A1A"
            />
          </View>
          <View style={styles.idInfo}>
            <Text style={styles.idLabel}>Farmer ID</Text>
            <Text style={styles.idValue}>{farmerId}</Text>
            <Text style={styles.memberSince}>Member since {memberSince}</Text>
          </View>
        </View>

        {/* Profile Completion Row */}
        <View style={styles.completionRow}>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${completion.percentage}%`,
                  backgroundColor: getCompletionColor(completion.percentage),
                },
              ]}
            />
          </View>
          <Text style={styles.completionText}>
            Profile {completion.percentage}% complete
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Scan QR to verify farmer identity</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    margin: 16,
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 16,
    alignItems: 'center',
  },
  headerText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  headerSubtext: {
    color: '#FFFFFF',
    fontSize: 12,
    opacity: 0.9,
  },
  body: {
    padding: 16,
  },
  mainRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  photoContainer: {
    marginRight: 16,
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  photoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#9CA3AF',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  detail: {
    fontSize: 13,
    color: '#6B7280',
  },
  qrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 16,
  },
  qrContainer: {
    padding: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  idInfo: {
    marginLeft: 16,
    flex: 1,
  },
  idLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  idValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    fontFamily: 'monospace',
  },
  memberSince: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  completionRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  completionText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  footer: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
});

export default FarmerIdCard;
