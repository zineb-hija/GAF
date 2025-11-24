import PropTypes from 'prop-types';
import React, { useCallback, useContext, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { NetworkContext } from '../../NetworkProvider';
import { colors, normalize } from '../../config';
import { useStaticContent, useVolunteerRefresh } from '../../hooks';
import { HtmlView } from '../HtmlView';
import { Image } from '../Image';
import { LoadingSpinner } from '../LoadingSpinner';
import { SafeAreaViewFlex } from '../SafeAreaViewFlex';
import { SectionHeader } from '../SectionHeader';
import { Wrapper } from '../Wrapper';

import { Service } from './Service';

export const ServiceTiles = ({
  hasDiagonalGradientBackground,
  html,
  image,
  isEditMode,
  query,
  staticJsonName,
  title
}) => {
  const { isConnected } = useContext(NetworkContext);
  const [refreshing, setRefreshing] = useState(false);

  // === C'EST ICI QU'IL FAUT DÉCOMMENTER ET SUPPRIMER LA VERSION mock/local ===
  const { data, loading, refetch, error } = useStaticContent({
    refreshTimeKey: `publicJsonFile-${staticJsonName}`,
    name: staticJsonName,
    type: 'json'
  });
  // === SUPPRIMER toute référence à 'homeServiceMock' ou autre import local ici ===

  const {
    data: htmlContent,
    loading: htmlLoading,
    refetch: htmlRefetch
  } = useStaticContent({
    refreshTimeKey: `publicJsonFile-${staticJsonName}Content`,
    name: `${staticJsonName}Content`,
    type: 'json'
  });

  const refresh = useCallback(async () => {
    setRefreshing(true);
    isConnected && (await refetch?.());
    isConnected && (await htmlRefetch?.());
    setRefreshing(false);
  }, [isConnected, refetch]);

  useVolunteerRefresh(refetch, query);

  if (loading || htmlLoading) {
    return <LoadingSpinner loading />;
  }

  const contentForAbove = html || htmlContent?.forAbove;
  const contentForBelow = htmlContent?.forBelow;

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

  // --- LA LOGIQUE POUR UTILISER ton tableau du backend SI PRÉSENT ---
  // Normalise different possible shapes returned by public JSON files.
  // The backend/public JSON may return either:
  // - an array at the root: [ { ... }, ... ]
  // - an object with a `content` array: { content: [ ... ] }
  // - other shapes like { items: [...] } or { tiles: [...] }
  // We try several common keys and fallback to the hardcoded array if nothing found.
  const normalizePublicData = (d) => {
    if (!d) return [];
    if (Array.isArray(d)) return d;
    if (Array.isArray(d.content)) return d.content;

    // try common alternative keys
    const candidateKeys = ['items', 'tiles', 'data', 'services', 'entries'];
    for (const key of candidateKeys) {
      if (Array.isArray(d[key])) return d[key];
    }

    // pick first array found among properties
    if (typeof d === 'object' && d !== null) {
      for (const k of Object.keys(d)) {
        if (Array.isArray(d[k])) return d[k];
      }
    }

    // If the backend returned an object map (e.g. { "Mitmachen": {...}, "Service": {...} })
    // convert it into an array of tiles. This matches backends that store navigation as an object.
    if (typeof d === 'object' && d !== null) {
      try {
        const values = Object.keys(d).map((key) => {
          const item = d[key] || {};

          // map backend fields to client tile shape
          const title = item.title || key;
          const routeName = item.screen || item.routeName;
          const params = item.params || (item.query ? { query: item.query, queryVariables: item.queryVariables || {} } : {});

          // ensure params.queryVariables is an object
          if (params && params.queryVariables === undefined) {
            params.queryVariables = item.queryVariables || {};
          }

          // add rootRouteName if present on backend mapping
          if (item.rootRouteName && !params.rootRouteName) params.rootRouteName = item.rootRouteName;

          // include subQuery if present
          if (item.subQuery !== undefined && params.subQuery === undefined) params.subQuery = item.subQuery;

          return {
            title,
            accessibilityLabel: title,
            icon: item.icon,
            iconName: item.iconName,
            routeName,
            params
          };
        });

        // if we found a non-empty array, return it
        if (Array.isArray(values) && values.length > 0) return values;
      } catch (e) {
        // fallthrough to return [] below
      }
    }

    return [];
  };

  const realData = normalizePublicData(data);
  const tilesData = realData.length > 0 ? realData : fallbackServices;

  // Helpful debug log while developing to see what the public JSON returned
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    try {
      console.debug('ServiceTiles - staticJsonName:', staticJsonName, 'raw data:', data, 'normalized:', realData);
    } catch (e) {
      // ignore logging errors
    }
  }

  return (
    <SafeAreaViewFlex>
      {isEditMode ? (
        <Service
          data={tilesData}
          isEditMode
          staticJsonName={staticJsonName}
          hasDiagonalGradientBackground={hasDiagonalGradientBackground}
        />
      ) : (
        <>
          <SectionHeader title={title} />
          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                colors={[colors.refreshControl]}
                tintColor={colors.refreshControl}
              />
            }
          >
            {!!image && (
              <Image source={{ uri: image }} containerStyle={styles.imageContainerStyle} />
            )}

            {!!contentForAbove && (
              <Wrapper>
                <HtmlView html={contentForAbove} />
              </Wrapper>
            )}

            <View style={styles.padding}>
              <Service data={tilesData} staticJsonName={staticJsonName} />
            </View>

            {!!contentForBelow && (
              <Wrapper>
                <HtmlView html={contentForBelow} />
              </Wrapper>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaViewFlex>
  );
};

const styles = StyleSheet.create({
  imageContainerStyle: {
    alignSelf: 'center'
  },
  padding: {
    padding: normalize(16),
    paddingBottom: normalize(8)
  }
});

ServiceTiles.propTypes = {
  hasDiagonalGradientBackground: PropTypes.bool,
  html: PropTypes.string,
  image: PropTypes.string,
  isEditMode: PropTypes.bool,
  query: PropTypes.string,
  staticJsonName: PropTypes.string.isRequired,
  title: PropTypes.string
};