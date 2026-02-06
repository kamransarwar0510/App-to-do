import React, { useEffect } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './navigation/AppNavigator';
import { TaskProvider } from './contexts/TaskContext';
import notifee, { AuthorizationStatus } from '@notifee/react-native';
import { scheduleDailyReminders } from './utils/notifications';
import AdManager from './services/AdManager';
import mobileAds from 'react-native-google-mobile-ads';
// In your App component or main entry point


const App = () => {
  // Initialize all app services when app starts
  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('🚀 Initializing app services...');
        
        // 1. Initialize AdManager
        console.log('📱 Initializing AdManager...');
        await AdManager.initialize();
        console.log('✅ AdManager initialized successfully');
        
        // Optional: Log current ad configuration
        const adConfig = await AdManager.getStatus();
        console.log('📊 Current Ad Configuration:', adConfig);
        
        // 2. Initialize AdMob (Google Mobile Ads)
        console.log('📱 Initializing AdMob...');
        await mobileAds().initialize();
        console.log('✅ AdMob initialized successfully');
        
        // 3. Setup Notification Permissions and Channels
        console.log('🔔 Setting up notifications...');
        
        // Create notification channel for Android
        if (Platform.OS === 'android') {
          await notifee.createChannel({
            id: 'default',
            name: 'Default Channel',
            importance: 4, // High importance
          });
          
          // Request notification permission for Android 13+
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
          );
          
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            console.log('⚠️ Notification permission denied on Android');
          } else {
            console.log('✅ Android notification permission granted');
          }
        }
        
        // Request notification permissions (cross-platform)
        const settings = await notifee.requestPermission();
        if (settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED) {
          console.log('✅ Notification permission granted');
          
          // 4. Schedule daily reminders only if permissions granted
          console.log('⏰ Scheduling daily reminders...');
          await scheduleDailyReminders();
          console.log('✅ Daily reminders scheduled');
        } else {
          console.log('⚠️ Notification permission denied - reminders disabled');
        }
        
        console.log('🎉 App initialization completed successfully');
        
      } catch (error) {
        console.error('❌ Failed to initialize app:', error);
        // App should still work even if some services fail
        // Consider showing a user-friendly error message or fallback
      }
    };
    
    initializeApp();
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