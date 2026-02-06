// services/AdManager.js
import RemoteConfigService from './RemoteConfigService';
import InterstitialAdService from './InterstitialAdService';

class AdManager {
  constructor() {
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    try {
      console.log('Initializing Ad Manager...');
      
      // Initialize remote config first
      await RemoteConfigService.initialize();
      
      // Initialize interstitial ads
      await InterstitialAdService.initialize();
      
      this.initialized = true;
      console.log('Ad Manager initialized successfully');
    } catch (error) {
      console.error('Ad Manager initialization failed:', error);
    }
  }

  // Call this when user completes a task
  async onTaskCompleted() {
    if (!this.initialized) {
      await this.initialize();
    }
    
    await InterstitialAdService.onTaskCompleted();
  }

  // Get banner ad configuration
  async getBannerConfig() {
    if (!this.initialized) {
      await this.initialize();
    }

    return {
      shouldShow: await RemoteConfigService.shouldShowBannerAds(),
      adUnitId: await RemoteConfigService.getBannerAdUnitId(),
      refreshRate: await RemoteConfigService.getBannerRefreshRate(),
    };
  }

  // Get interstitial ad configuration
  async getInterstitialConfig() {
    if (!this.initialized) {
      await this.initialize();
    }

    return {
      shouldShow: await RemoteConfigService.shouldShowInterstitialAds(),
      adUnitId: await RemoteConfigService.getInterstitialAdUnitId(),
      frequency: await RemoteConfigService.getInterstitialFrequency(),
    };
  }

  // Force show interstitial (for testing)
  async forceShowInterstitial() {
    await InterstitialAdService.forceShowAd();
  }

  // Get current ad status (for debugging)
  getStatus() {
    return {
      initialized: this.initialized,
      remoteConfig: RemoteConfigService.initialized,
      interstitial: InterstitialAdService.getStatus(),
    };
  }

  // Reset interstitial counter (for testing)
  async resetInterstitialCounter() {
    await InterstitialAdService.resetCounter();
  }
}

export default new AdManager();