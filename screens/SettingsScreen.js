import React from 'react';
import { View, Text, Button, Alert } from 'react-native';
import IgnoreBatteryOptimization from 'react-native-ignore-battery-optimization';

export default function SettingsScreen() {
  const handleBatteryOptimization = async () => {
    try {
      const enabled = await IgnoreBatteryOptimization.isBatteryOptimizationEnabled();
      if (enabled) {
        Alert.alert(
          'Disable Battery Optimization',
          'To ensure alarms and reminders work reliably, please exclude this app from battery optimization.',
          [
            {
              text: 'Open Settings',
              onPress: () => IgnoreBatteryOptimization.openBatteryOptimizationSettings(),
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      } else {
        Alert.alert('Battery Optimization', 'Battery optimization is already disabled for this app.');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not check battery optimization status.');
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Settings Screen</Text>
      <Button title="Disable Battery Optimization" onPress={handleBatteryOptimization} />
    </View>
  );
} 