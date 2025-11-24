// ...existing code...
import PropTypes from 'prop-types';
import React, { useContext, useEffect, useState } from 'react';
import { StyleSheet, UIManager, Platform, Text, View } from 'react-native';

import Map from '../components/map/Map';
import { TextListItem, Wrapper } from '../components';
import { SettingsContext } from '../SettingsProvider';
import { colors, normalize } from '../config';
import { navigationToArtworksDetailScreen } from '../helpers';

export default function MapViewScreen({ navigation, route }) {
  const {
    geometryTourData,
    isAugmentedReality,
    isMaximizeButtonVisible,
    locations,
    onMarkerPress,
    selectedMarker,
    showsUserLocation
  } = route?.params ?? {};

  const { globalSettings } = useContext(SettingsContext) ?? {};
  const { navigation: navigationType } = globalSettings ?? {};

  const { data } = route?.params?.augmentedRealityData ?? {};

  const [modelId, setModelId] = useState();
  const [modelData, setModelData] = useState();

  useEffect(() => {
    if (isAugmentedReality) {
      navigationToArtworksDetailScreen({ data, isShow: true, modelId, setModelData });
    }
  }, [modelId]);

  // guard: avoid rendering native AIRMap when module isn't registered
  const isMapAvailable =
    Platform.OS === 'web' ||
    !!(UIManager.getViewManagerConfig && UIManager.getViewManagerConfig('AIRMap'));

  return (
    <>
      {isMapAvailable ? (
        <Map
          geometryTourData={geometryTourData}
          isMaximizeButtonVisible={isMaximizeButtonVisible}
          locations={locations}
          mapStyle={styles.map}
          onMarkerPress={isAugmentedReality ? setModelId : onMarkerPress}
          selectedMarker={selectedMarker}
          showsUserLocation={showsUserLocation}
        />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderTitle}>Carte non disponible</Text>
          <Text style={styles.placeholderText}>
            Le module natif react-native-maps (AIRMap) n'est pas présent dans ce build.
            Si vous utilisez Expo Dev Client, rebuild le client avec react-native-maps (EAS).
            Sinon, installez/compilez le module natif et relancez l'application.
          </Text>
        </View>
      )}

      {isAugmentedReality && modelData && (
        <Wrapper
          small
          style={[styles.listItemContainer, stylesWithProps({ navigationType }).position]}
        >
          <TextListItem
            item={{
              ...modelData,
              bottomDivider: false,
              subtitle: modelData.payload?.locationInfo,
              onPress: () =>
                navigationToArtworksDetailScreen({
                  data,
                  isNavigation: true,
                  modelId,
                  navigation
                })
            }}
            navigation={navigation}
          />
        </Wrapper>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  augmentedRealityInfoContainer: {
    width: '90%'
  },
  map: {
    width: '100%',
    height: '100%'
  },
  marginTop: {
    marginTop: normalize(14)
  },
  listItemContainer: {
    backgroundColor: colors.surface,
    borderRadius: normalize(12),
    left: '4%',
    position: 'absolute',
    right: '4%',
    width: '92%',
    elevation: 2,
    shadowColor: colors.shadowRgba,
    shadowOffset: {
      height: 5,
      width: 0
    },
    shadowOpacity: 0.5,
    shadowRadius: 3
  },
  placeholder: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background
  },
  placeholderTitle: {
    fontWeight: '700',
    marginBottom: 8
  },
  placeholderText: {
    textAlign: 'center',
    color: colors.textSecondary
  }
});

const stylesWithProps = ({ navigationType }) =>
  StyleSheet.create({
    position: {
      bottom: navigationType === 'drawer' ? '8%' : '4%'
    }
  });

MapViewScreen.propTypes = {
  navigation: PropTypes.object,
  route: PropTypes.object
};
// ...existing code...