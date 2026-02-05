// Profile Setup Screen for ShambaSmart Mobile
// Wizard-style form for new users to complete their "agricultural passport"

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuthStore } from '../../stores/authStore';
import { createFarmer } from '../../services/farmer';
import {
  NAKURU_SUB_COUNTIES,
  COMMON_CROPS,
  COMMON_LIVESTOCK,
  type FarmerProfileSetup,
} from '../../types/farmer';

/**
 * Profile Setup Screen
 * Displayed after Google Sign-In for new users to complete their farmer profile
 */
const ProfileSetupScreen = () => {
  const { user, setFarmer, setIsNewUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  // Form state
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || '');
  const [phone, setPhone] = useState('');
  const [subCounty, setSubCounty] = useState('');
  const [farmSize, setFarmSize] = useState('');
  const [yearsFarming, setYearsFarming] = useState('');
  const [selectedCrops, setSelectedCrops] = useState<string[]>([]);
  const [selectedLivestock, setSelectedLivestock] = useState<string[]>([]);

  /**
   * Toggle crop selection (multi-select)
   */
  const toggleCrop = (crop: string) => {
    setSelectedCrops((prev) =>
      prev.includes(crop) ? prev.filter((c) => c !== crop) : [...prev, crop]
    );
  };

  /**
   * Toggle livestock selection (multi-select)
   */
  const toggleLivestock = (animal: string) => {
    setSelectedLivestock((prev) =>
      prev.includes(animal) ? prev.filter((a) => a !== animal) : [...prev, animal]
    );
  };

  /**
   * Validate and submit profile
   */
  const handleSubmit = async () => {
    // Validation
    if (!fullName.trim()) {
      Alert.alert('Required', 'Please enter your full name');
      return;
    }
    if (!subCounty) {
      Alert.alert('Required', 'Please select your sub-county');
      return;
    }
    if (!farmSize || isNaN(parseFloat(farmSize))) {
      Alert.alert('Required', 'Please enter your farm size');
      return;
    }

    setIsLoading(true);
    try {
      const profile: FarmerProfileSetup = {
        full_name: fullName.trim(),
        phone: phone.trim(),
        sub_county: subCounty,
        farm_size_acres: parseFloat(farmSize),
        crops: selectedCrops,
        livestock: selectedLivestock,
        years_farming: yearsFarming ? parseInt(yearsFarming, 10) : 0,
      };

      const farmer = await createFarmer(user!.id, profile);
      setFarmer(farmer);
      setIsNewUser(false);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to save profile';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Complete Your Profile</Text>
        <Text style={styles.subtitle}>Set up your agricultural passport</Text>

        {/* Full Name */}
        <View style={styles.field}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter your full name"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="words"
          />
        </View>

        {/* Phone */}
        <View style={styles.field}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="e.g., 0712345678"
            placeholderTextColor="#9CA3AF"
            keyboardType="phone-pad"
          />
        </View>

        {/* Sub-County */}
        <View style={styles.field}>
          <Text style={styles.label}>Sub-County *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={subCounty}
              onValueChange={setSubCounty}
              style={styles.picker}
            >
              <Picker.Item label="Select sub-county..." value="" color="#9CA3AF" />
              {NAKURU_SUB_COUNTIES.map((sc) => (
                <Picker.Item key={sc} label={sc} value={sc} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Farm Size */}
        <View style={styles.field}>
          <Text style={styles.label}>Farm Size (acres) *</Text>
          <TextInput
            style={styles.input}
            value={farmSize}
            onChangeText={setFarmSize}
            placeholder="e.g., 2.5"
            placeholderTextColor="#9CA3AF"
            keyboardType="decimal-pad"
          />
        </View>

        {/* Years Farming */}
        <View style={styles.field}>
          <Text style={styles.label}>Years of Farming Experience</Text>
          <TextInput
            style={styles.input}
            value={yearsFarming}
            onChangeText={setYearsFarming}
            placeholder="e.g., 5"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
          />
        </View>

        {/* Crops */}
        <View style={styles.field}>
          <Text style={styles.label}>What crops do you grow?</Text>
          <View style={styles.chipContainer}>
            {COMMON_CROPS.map((crop) => (
              <TouchableOpacity
                key={crop}
                style={[styles.chip, selectedCrops.includes(crop) && styles.chipSelected]}
                onPress={() => toggleCrop(crop)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedCrops.includes(crop) && styles.chipTextSelected,
                  ]}
                >
                  {crop}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Livestock */}
        <View style={styles.field}>
          <Text style={styles.label}>What livestock do you keep?</Text>
          <View style={styles.chipContainer}>
            {COMMON_LIVESTOCK.map((animal) => (
              <TouchableOpacity
                key={animal}
                style={[
                  styles.chip,
                  selectedLivestock.includes(animal) && styles.chipSelected,
                ]}
                onPress={() => toggleLivestock(animal)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedLivestock.includes(animal) && styles.chipTextSelected,
                  ]}
                >
                  {animal}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Complete Setup</Text>
          )}
        </TouchableOpacity>

        {/* Spacer at bottom */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAF5',
  },
  scroll: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
  },
  field: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1A1A1A',
  },
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  chipSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  chipText: {
    color: '#374151',
    fontSize: 14,
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  button: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 32,
  },
});

export default ProfileSetupScreen;
