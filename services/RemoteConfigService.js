// services/RemoteConfigService.js
import remoteConfig from '@react-native-firebase/remote-config';

class RemoteConfigService {
  constructor() {
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    try {
      // Set default values
      await remoteConfig().setDefaults({
        show_banner_ads: true,
        show_interstitial_ads: true,
        banner_ad_unit_id: 'ca-app-pub-3940256099942544/6300978111',
        interstitial_ad_unit_id: 'ca-app-pub-3940256099942544/1033173712',
        interstitial_frequency: 2, // Show after every 2 task completions
        banner_refresh_rate: 60000, // 60 seconds
      });

      // Set cache expiration (12 hours for production, 0 for development)
      await remoteConfig().setConfigSettings({
        minimumFetchIntervalMillis: __DEV__ ? 0 : 43200000, // 12 hours
      });

      // Fetch and activate
      await remoteConfig().fetchAndActivate();
      
      this.initialized = true;
      console.log('Remote Config initialized successfully');
    } catch (error) {
      console.error('Remote Config initialization failed:', error);
    }
  }

  async getValue(key) {
    if (!this.initialized) {
      await this.initialize();
    }
    
    try {
      const config = remoteConfig().getValue(key);
      return config.asBoolean ? config.asBoolean() : 
             config.asNumber ? config.asNumber() : 
             config.asString();
    } catch (error) {
      console.error(`Error getting remote config value for ${key}:`, error);
      return null;
    }
  }

  async shouldShowBannerAds() {
    return await this.getValue('show_banner_ads');
  }

  async shouldShowInterstitialAds() {
    return await this.getValue('show_interstitial_ads');
  }

  async getBannerAdUnitId() {
    return await this.getValue('banner_ad_unit_id');
  }

  async getInterstitialAdUnitId() {
    return await this.getValue('interstitial_ad_unit_id');
  }

  async getInterstitialFrequency() {
    return await this.getValue('interstitial_frequency');
  }

  async getBannerRefreshRate() {
    return await this.getValue('banner_refresh_rate');
  }
}

export default new RemoteConfigService();