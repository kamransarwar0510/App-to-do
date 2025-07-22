import React, { useEffect } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './navigation/AppNavigator';
import { TaskProvider } from './contexts/TaskContext';
import notifee, { AuthorizationStatus } from '@notifee/react-native';
import { scheduleDailyReminders } from './utils/notifications';

// In your App component or main entry point


const App = () => {
  useEffect(() => {
    // Request notification permissions
    const requestPermissions = async () => {
      if (Platform.OS === 'android') {
        // Create a channel required for Android notifications
        await notifee.createChannel({
          id: 'default',
          name: 'Default Channel',
        });

        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission denied on Android');
        }
      }

      // iOS: Request permissions
      const settings = await notifee.requestPermission();
      if (settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
        console.log('Notification permission granted');
      } else {
        console.log('Notification permission denied');
      }
    };

    requestPermissions();
    // Schedule daily reminders after requesting permissions
    scheduleDailyReminders();
  }, []);

  return (
    <TaskProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </TaskProvider>
  );
};

export default App;