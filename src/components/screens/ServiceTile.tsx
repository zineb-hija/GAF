import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import React, { ComponentProps, useCallback, useContext, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, consts, device, Icon, IconSet, IconUrl, normalize } from '../../config';
import { openLink } from '../../helpers/linkHelper';
import { useOpenWebScreen } from '../../hooks';
import { normalizeStyleValues } from '../../helpers';
import { OrientationContext } from '../../OrientationProvider';
import { Image } from '../Image';
import { fetchWithTimeout, isOkResponse } from '../../helpers/fetchWithTimeout';
import { Badge } from '../profile';
import { ServiceBox } from '../ServiceBox';
import { BoldText } from '../Text';

export type TServiceTile = {
  accessibilityLabel: string;
  icon: string;
  iconName?: ComponentProps<typeof IconSet>['name'];
  image: string;
  isVisible?: boolean;
  numberOfTiles?: number;
  params?: any;
  query?: string;
  routeName: string;
  style?: {
    fontStyle?: any;
    iconStyle?: any;
    numberOfLines?: number;
    tileStyle?: any;
  };
  svg?: string;
  tile?: string;
  tileSizeFactor?: number;
  title: string;
};

/* eslint-disable complexity */
export const ServiceTile = ({
  draggableId,
  hasDiagonalGradientBackground = false,
  isEditMode = false,
  isLastRow = false,
  item,
  onToggleVisibility,
  serviceTiles,
  tileSizeFactor = 1
}: {
  draggableId: string;
  hasDiagonalGradientBackground?: boolean;
  isEditMode?: boolean;
  isLastRow?: boolean;
  item: TServiceTile;
  onToggleVisibility: (
    toggleableId: string,
    isVisible: boolean,
    setIsVisible: (isVisible: boolean) => void
  ) => void;
  tileSizeFactor?: number;
  serviceTiles?: any;
}) => {
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { orientation, dimensions } = useContext(OrientationContext);
  const safeAreaInsets = useSafeAreaInsets();
  const [isVisible, setIsVisible] = useState(item.isVisible ?? true);
  const [hasValidRemoteIcon, setHasValidRemoteIcon] = useState<boolean | null>(null);
  const onPress = useCallback(
    () => {
      if (isEditMode) return onToggleVisibility(draggableId, isVisible, setIsVisible);

      // Prefer internal navigation if a routeName is provided
      if (item?.routeName) {
        // clone params so we don't mutate original
        const params = item.params ? { ...item.params } : {};

        // Normalize params for the Html screen: ensure queryVariables.name exists
        // HtmlScreen requires route.params.queryVariables.name to fetch the content.
        try {
          const routeNameStr = (item.routeName || '').toString();
          if (routeNameStr.toLowerCase() === 'html') {
            let qv = params.queryVariables ?? params.queryVariables;

            // if queryVariables is an array, try to extract an object with a name
            if (Array.isArray(qv)) {
              const found = qv.find((x) => x && typeof x === 'object' && x.name) || qv[0];
              qv = found || {};
            }

            // If still missing a name, fallback to known fields
            if (!qv || !qv.name) {
              const fallbackName =
                params.title || params.rootRouteName || item.title || (params.staticJsonName && params.staticJsonName.toString()) || 'home';
              qv = { ...(qv || {}), name: fallbackName };
            }

            params.queryVariables = qv;
          }
        } catch (e) {
          if (typeof __DEV__ !== 'undefined' && __DEV__) {
            console.debug('ServiceTile - normalize Html params failed', e, item);
          }
        }

        // Dev-only debug: print the normalized params so we can inspect what HtmlScreen will receive
        if (typeof __DEV__ !== 'undefined' && __DEV__) {
          try {
            const safeStringify = (v: any) => {
              try {
                return JSON.stringify(v, (_k, val) => {
                  if (typeof val === 'function') return undefined;
                  return val;
                });
              } catch (e) {
                return String(v);
              }
            };

            console.debug('ServiceTile - navigating', {
              routeName: item.routeName,
              query: params?.query,
              queryVariablesName: params?.queryVariables?.name,
              params: safeStringify(params)
            });
          } catch (e) {}
        }

        return navigation.push(item.routeName, params);
      }

      // Support opening external links provided in common fields
      const possibleUrl = item?.url || item?.link || item?.externalServiceUrl || item?.external_url;

      if (possibleUrl) {
        const openWebScreen = useOpenWebScreen(item?.title || '', possibleUrl);
        return openLink(possibleUrl, openWebScreen);
      }

          // Try client-side title-based mapping for common tiles
          const title = (item?.title || '').toString().toLowerCase();

          if (title.includes('feedback')) {
            return navigation.push(ScreenName.Feedback, item.params || {});
          }

          if (title.includes('weiter') || title.includes('more')) {
            return navigation.push(ScreenName.TilesScreen, {
              staticJsonName: item.params?.staticJsonName || 'moreTiles',
              titleFallback: item.title,
              ...item.params
            });
          }

          if (title.includes('smart') || title.includes('village')) {
            const fallbackUrl = appJson.expo?.githubUrl || 'https://smart-village.app';
            const openWebScreen = useOpenWebScreen(item?.title || '', fallbackUrl);
            return openLink(fallbackUrl, openWebScreen);
          }

          // Nothing matched — log for debugging in dev
          if (typeof __DEV__ !== 'undefined' && __DEV__) {
            try {
              console.debug('ServiceTile - onPress: no routeName, no url and no mapping for item', item);
            } catch (e) {}
          }
    },
    [isEditMode, onToggleVisibility, draggableId, isVisible, item, navigation]
  );

  // Check if remote icon URL is valid (avoid rendering broken remote images)
  React.useEffect(() => {
    let mounted = true;
    const uri = item?.icon;

    if (!uri || uri.startsWith('file:///') || uri === 'NO_IMAGE') {
      setHasValidRemoteIcon(false);
      return () => (mounted = false);
    }

    // Only check http(s) urls
    if (!/^https?:\/\//i.test(uri)) {
      setHasValidRemoteIcon(false);
      return () => (mounted = false);
    }

    // Try a HEAD request to validate the resource. Use a fetch helper with timeout and retry.
    (async () => {
      try {
        // prefer HEAD but some servers don't support it — allow fallback in helper via GET retry
        const resp = await fetchWithTimeout(uri, { method: 'HEAD', timeout: 8000 }, 1);
        if (!mounted) return;
        setHasValidRemoteIcon(isOkResponse(resp));
      } catch (e) {
        // second chance: try GET (handled by helper retries)
        try {
          const resp2 = await fetchWithTimeout(uri, { method: 'GET', timeout: 10000 }, 1);
          if (!mounted) return;
          setHasValidRemoteIcon(isOkResponse(resp2));
        } catch (err) {
          if (!mounted) return;
          // network timed out or returned an error — fallback to bundled icon
          setHasValidRemoteIcon(false);
          if (typeof __DEV__ !== 'undefined' && __DEV__) console.debug('ServiceTile - icon HEAD/GET failed', uri, err);
        }
      }
    })();

    return () => (mounted = false);
  }, [item?.icon]);
  const ToggleVisibilityIcon = isVisible ? Icon.Visible : Icon.Unvisible;
  const { fontStyle = {}, iconStyle = {}, numberOfLines, tileStyle = {} } = serviceTiles;
  const { style: itemStyle } = item;
  const {
    fontStyle: itemFontStyle = {},
    iconStyle: itemIconStyle = {},
    numberOfLines: itemNumberOfLines,
    tileStyle: itemTileStyle = {}
  } = itemStyle || {};

  const hasTileStyle = !!Object.keys(itemTileStyle).length || !!Object.keys(tileStyle).length;

  const normalizedFontStyle = normalizeStyleValues(
    Object.keys(itemFontStyle).length ? itemFontStyle : fontStyle
  );
  const normalizedIconStyle = normalizeStyleValues(
    Object.keys(itemIconStyle).length ? itemIconStyle : iconStyle
  );
  const normalizedTileStyle = normalizeStyleValues(
    Object.keys(itemTileStyle).length ? itemTileStyle : tileStyle
  );

  return (
    <ServiceBox
      bigTile={!!item.tile || hasTileStyle}
      dimensions={dimensions}
      numberOfTiles={item?.numberOfTiles}
      orientation={orientation}
      style={[
        normalizedTileStyle,
        isEditMode && styles.editModeServiceBox,
        isLastRow && styles.marginLeft
      ]}
    >
      <TouchableOpacity
        style={[hasTileStyle && styles.button]}
        onPress={onPress}
        accessibilityLabel={
          item.accessibilityLabel
            ? `(${item.accessibilityLabel}) ${consts.a11yLabel.button}`
            : undefined
        }
      >
        {isEditMode && (
          <ToggleVisibilityIcon
            color={colors.placeholder}
            size={normalize(20)}
            style={[styles.toggleVisibilityIcon, !!item.tile && styles.toggleVisibilityIconBigTile]}
          />
        )}
        <View style={[!isVisible && styles.invisible]}>
          {
            (() => {
              // build the icon element with fallbacks
              if (item.iconName) {
                return (
                  <Icon.NamedIcon
                    color={
                      normalizedIconStyle.color
                        ? normalizedIconStyle.color
                        : hasDiagonalGradientBackground
                        ? colors.lightestText
                        : undefined
                    }
                    name={item.iconName}
                    size={normalizedIconStyle.size || normalize(30)}
                    strokeColor={normalizedIconStyle.strokeColor}
                    strokeWidth={normalizedIconStyle.strokeWidth}
                    style={[styles.serviceIcon, normalizedIconStyle]}
                  />
                );
              }

              if (item.svg) {
                return (
                  <IconUrl
                    color={
                      normalizedIconStyle.color
                        ? normalizedIconStyle.color
                        : hasDiagonalGradientBackground
                        ? colors.lightestText
                        : undefined
                    }
                    iconName={item.svg}
                    size={normalizedIconStyle.size || normalize(30)}
                    strokeColor={normalizedIconStyle.strokeColor}
                    strokeWidth={normalizedIconStyle.strokeWidth}
                    style={[styles.serviceIcon, normalizedIconStyle]}
                  />
                );
              }

              if (hasValidRemoteIcon === false && !item.tile) {
                return (
                  <Icon.NamedIcon
                    color={
                      normalizedIconStyle.color
                        ? normalizedIconStyle.color
                        : hasDiagonalGradientBackground
                        ? colors.lightestText
                        : undefined
                    }
                    name="Service"
                    size={normalizedIconStyle.size || normalize(30)}
                    style={[styles.serviceIcon, normalizedIconStyle]}
                  />
                );
              }

              return (
                <Image
                  source={{ uri: item.icon || item.tile }}
                  childrenContainerStyle={[
                    styles.serviceImage,
                    !!item.icon && {
                      height: normalizedIconStyle.size || normalize(30)
                    },
                    !!item.tile &&
                      stylesWithProps({
                        tileSizeFactor,
                        orientation,
                        safeAreaInsets
                      }).bigTile
                  ]}
                  PlaceholderContent={null}
                  resizeMode="contain"
                />
              );
            })()
          }

          {!!item?.query && <Badge />}

          {!!item.title && (
            <BoldText
              small
              lightest={hasDiagonalGradientBackground}
              primary={!hasDiagonalGradientBackground}
              center
              accessibilityLabel={`(${item.title}) ${consts.a11yLabel.button}`}
              numberOfLines={itemNumberOfLines || numberOfLines}
              style={normalizedFontStyle}
            >
              {item.title}
            </BoldText>
          )}
        </View>
      </TouchableOpacity>
    </ServiceBox>
  );
};
/* eslint-enable complexity */

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%'
  },
  editModeServiceBox: {
    flex: 1,
    marginBottom: 0
  },
  marginLeft: {
    marginLeft: normalize(8)
  },
  serviceIcon: {
    alignSelf: 'center',
    paddingVertical: normalize(7.5)
  },
  serviceImage: {
    alignSelf: 'center',
    marginBottom: normalize(7),
    width: '100%'
  },
  toggleVisibilityIcon: {
    backgroundColor: colors.surface,
    position: 'absolute',
    right: normalize(-1),
    top: normalize(-1),
    zIndex: 1
  },
  toggleVisibilityIconBigTile: {
    top: normalize(2)
  },
  invisible: {
    opacity: 0.2
  }
});

/* eslint-disable react-native/no-unused-styles */
/* this works properly, we do not want that warning */
const stylesWithProps = ({
  tileSizeFactor = 1,
  orientation,
  safeAreaInsets
}: {
  tileSizeFactor?: number;
  orientation: string;
  safeAreaInsets: EdgeInsets;
}) => {
  const containerPadding = normalize(14);
  const numberOfTiles = orientation === 'landscape' ? 5 : 3;
  const deviceHeight = device.height - safeAreaInsets.left - safeAreaInsets.right;

  // calculate tile sizes based on device orientation, safe are insets and padding
  const tileSize =
    ((orientation === 'landscape' ? deviceHeight : device.width) - 2 * containerPadding) /
    numberOfTiles;

  return StyleSheet.create({
    bigTile: {
      height: tileSize * tileSizeFactor,
      marginBottom: 0,
      width: tileSize
    }
  });
};
/* eslint-enable react-native/no-unused-styles */
