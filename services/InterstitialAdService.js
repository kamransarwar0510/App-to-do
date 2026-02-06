// services/InterstitialAdService.js (Alternative Version)
import { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RemoteConfigService from './RemoteConfigService';

class InterstitialAdService {
  constructor() {
    this.interstitial = null;
    this.isLoaded = false;
    this.isLoading = false;
    this.taskCompletionCount = 0;
    this.frequency = 1;
    this.shouldShowAds = true;
    this.adUnitId = TestIds.INTERSTITIAL;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    try {
      // Get remote config values
      this.shouldShowAds = await RemoteConfigService.shouldShowInterstitialAds();
      this.frequency = await RemoteConfigService.getInterstitialFrequency();
      const unitId = await RemoteConfigService.getInterstitialAdUnitId();
      this.adUnitId = __DEV__ ? TestIds.INTERSTITIAL : unitId;

      // Load saved task completion count
      const savedCount = await AsyncStorage.getItem('taskCompletionCount');
      this.taskCompletionCount = savedCount ? parseInt(savedCount) : 0;

      console.log('Interstitial Ad Config:', {
        shouldShow: this.shouldShowAds,
        frequency: this.frequency,
        unitId: this.adUnitId,
        currentCount: this.taskCompletionCount
      });

      if (this.shouldShowAds) {
        this.loadAd();
      }

      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize interstitial ad service:', error);
    }
  }

  loadAd() {
    if (!this.shouldShowAds || this.isLoading || this.isLoaded) return;

    try {
      this.isLoading = true;
      
      // Create new interstitial ad instance - try different methods
      try {
        // Method 1: Most common method
        this.interstitial = InterstitialAd.createForAdRequest(this.adUnitId);
      } catch (e1) {
        try {
          // Method 2: Alternative method
          this.interstitial = new InterstitialAd(this.adUnitId);
        } catch (e2) {
          try {
            // Method 3: Static create method
            this.interstitial = InterstitialAd.create(this.adUnitId);
          } catch (e3) {
            console.error('All interstitial creation methods failed:', { e1, e2, e3 });
            this.isLoading = false;
            return;
          }
        }
      }

      // Add event listeners
      const loadedListener = this.interstitial.addAdEventListener(AdEventType.LOADED, () => {
        this.isLoaded = true;
        this.isLoading = false;
        console.log('Interstitial ad loaded successfully');
      });

      const errorListener = this.interstitial.addAdEventListener(AdEventType.ERROR, (error) => {
        console.log('Interstitial ad failed to load:', error);
        this.isLoaded = false;
        this.isLoading = false;
        // Retry after 30 seconds
        setTimeout(() => this.loadAd(), 30000);
      });

      const openedListener = this.interstitial.addAdEventListener(AdEventType.OPENED, () => {
        console.log('Interstitial ad opened');
      });

      const closedListener = this.interstitial.addAdEventListener(AdEventType.CLOSED, () => {
        console.log('Interstitial ad closed');
        this.isLoaded = false;
        // Clean up listeners
        loadedListener();
        errorListener();
        openedListener();
        closedListener();
        // Load next ad
        setTimeout(() => this.loadAd(), 1000);
      });

      // Start loading the ad
      this.interstitial.load();
    } catch (error) {
      console.error('Failed to create/load interstitial ad:', error);
      this.isLoading = false;
      // Try again after 60 seconds
      setTimeout(() => this.loadAd(), 60000);
    }
  }

  async onTaskCompleted() {
    if (!this.shouldShowAds) return;

    this.taskCompletionCount++;
    
    // Save count to storage
    try {
      await AsyncStorage.setItem('taskCompletionCount', this.taskCompletionCount.toString());
    } catch (error) {
      console.error('Failed to save task completion count:', error);
    }

    console.log(`Task completed. Count: ${this.taskCompletionCount}, Frequency: ${this.frequency}`);

    // Show ad if frequency is reached
    if (this.taskCompletionCount % this.frequency === 0) {
      this.showAd();
    }
  }

  async showAd() {
    if (!this.shouldShowAds) {
      console.log('Ads disabled by remote config');
      return;
    }

    if (!this.isLoaded) {
      console.log('Interstitial ad not loaded yet');
      return;
    }

    if (!this.interstitial) {
      console.log('No interstitial ad instance available');
      return;
    }

    try {
      await this.interstitial.show();
    } catch (error) {
      console.error('Failed to show interstitial ad:', error);
      this.isLoaded = false;
      // Try to load a new ad
      setTimeout(() => this.loadAd(), 5000);
    }
  }

  // Method to manually trigger ad (for testing)
  async forceShowAd() {
    console.log('Force showing interstitial ad...');
    console.log('Current status:', this.getStatus());
    
    if (this.isLoaded && this.interstitial) {
      try {
        await this.interstitial.show();
        return;
      } catch (error) {
        console.error('Failed to force show loaded ad:', error);
      }
    }

    // If no ad is loaded, try to load and show
    console.log('No ad loaded, attempting to load new ad...');
    this.loadAd();
    
    // Wait for ad to load then show
    const checkAndShow = () => {
      setTimeout(() => {
        if (this.isLoaded && this.interstitial) {
          this.interstitial.show().catch(err => {
            console.error('Failed to show newly loaded ad:', err);
          });
        } else if (!this.isLoading) {
          console.log('Ad still not loaded after waiting');
        }
      }, 3000);
    };
    
    checkAndShow();
  }

  // Reset counter (useful for testing)
  async resetCounter() {
    this.taskCompletionCount = 0;
    try {
      await AsyncStorage.setItem('taskCompletionCount', '0');
      console.log('Task completion counter reset to 0');
    } catch (error) {
      console.error('Failed to reset counter:', error);
    }
  }

  // Get current status
  getStatus() {
    return {
      initialized: this.initialized,
      shouldShowAds: this.shouldShowAds,
      isLoaded: this.isLoaded,
      isLoading: this.isLoading,
      taskCompletionCount: this.taskCompletionCount,
      frequency: this.frequency,
      nextAdAt: this.frequency - (this.taskCompletionCount % this.frequency),
      adUnitId: this.adUnitId,
      hasInterstitialInstance: !!this.interstitial
    };
  }
}

export default new InterstitialAdService();