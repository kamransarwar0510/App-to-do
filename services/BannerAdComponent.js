// components/BannerAdComponent.js
import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import RemoteConfigService from '../services/RemoteConfigService';

const BannerAdComponent = ({ style }) => {
  const [showAd, setShowAd] = useState(false);
  const [adUnitId, setAdUnitId] = useState(null);
  const [refreshRate, setRefreshRate] = useState(60000);

  useEffect(() => {
    initializeAd();
  }, []);

  const initializeAd = async () => {
    try {
      const shouldShow = await RemoteConfigService.shouldShowBannerAds();
      const unitId = await RemoteConfigService.getBannerAdUnitId();
      const rate = await RemoteConfigService.getBannerRefreshRate();

      setShowAd(shouldShow);
      setAdUnitId(__DEV__ ? TestIds.BANNER : unitId);
      setRefreshRate(rate);

      console.log('Banner Ad Config:', { shouldShow, unitId, rate });
    } catch (error) {
      console.error('Failed to initialize banner ad:', error);
      // Fallback to default values
      setShowAd(true);
      setAdUnitId(TestIds.BANNER);
    }
  };

  if (!showAd || !adUnitId) {
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <BannerAd
        unitId={adUnitId}
        size={BannerAdSize.ADAPTIVE_BANNER}
        requestOptions={{ 
          requestNonPersonalizedAdsOnly: true,
        }}
        onAdLoaded={() => {
          console.log('Banner ad loaded');
        }}
        onAdFailedToLoad={(error) => {
          console.log('Banner ad failed to load:', error);
        }}
        onAdOpened={() => {
          console.log('Banner ad opened');
        }}
        onAdClosed={() => {
          console.log('Banner ad closed');
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 10,
  },
});

export default BannerAdComponent;