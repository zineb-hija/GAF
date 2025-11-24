import PropTypes from 'prop-types';
import React, { useContext } from 'react';
import { StyleSheet, View } from 'react-native';

import { normalize, texts } from '../config';
import { useHomeRefresh, useStaticContent } from '../hooks';
import { SettingsContext } from '../SettingsProvider';

import { DiagonalGradient } from './DiagonalGradient';
import { Service } from './screens/Service';
import { SectionHeader } from './SectionHeader';

export const HomeService = ({ publicJsonFile }) => {
  const { globalSettings } = useContext(SettingsContext);

  const { data, loading, refetch } = useStaticContent({
    refreshTimeKey: `publicJsonFile-${publicJsonFile}`,
    name: publicJsonFile,
    type: 'json'
  });

  useHomeRefresh(refetch);

  console.log('HomeService - loading:', loading, 'data:', data);

  // Temporairement supprimé pour debug
  // if (loading) return null;

  const { sections = {} } = globalSettings;
  const { headlineService = texts.homeTitles.service } = sections;

  // Fallback services si pas de données du serveur
  const fallbackServices = [
    {
      title: 'Services',
      accessibilityLabel: 'Services',
      iconName: 'Service',
      routeName: 'Service',
      params: { title: 'Services' }
    },
    {
      title: 'Kartenansicht',
      accessibilityLabel: 'Carte',
      iconName: 'Location',
      routeName: 'MapView',
      params: { title: 'Carte' }
    },
    {
      title: 'Événements',
      accessibilityLabel: 'Événements',
      iconName: 'Calendar',
      routeName: 'Events',
      params: { title: 'Événements' }
    },
    {
      title: 'À propos',
      accessibilityLabel: 'À propos',
      iconName: 'About',
      routeName: 'About',
      params: { title: 'À propos' }
    }
  ];

  const servicesToShow = data && data.length > 0 ? data : fallbackServices;

  return (
    <View>
      <SectionHeader title={headlineService} />
      <DiagonalGradient style={styles.padding}>
        <Service data={servicesToShow} staticJsonName={publicJsonFile} hasDiagonalGradientBackground />
      </DiagonalGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  padding: {
    padding: normalize(14)
  }
});

HomeService.propTypes = {
  publicJsonFile: PropTypes.string.isRequired
};
