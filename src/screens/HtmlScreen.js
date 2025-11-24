import PropTypes from 'prop-types';
import React, { useCallback, useContext, useEffect, useState } from 'react';
import { RefreshControl, ScrollView } from 'react-native';

import {
  EmptyMessage,
  HtmlView,
  MultiButtonWithSubQuery,
  navigateWithSubQuery,
  SafeAreaViewFlex,
  Wrapper
} from '../components';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { colors, consts, texts } from '../config';
import { trimNewLines } from '../helpers';
import { useStaticContent, useTrackScreenViewAsync } from '../hooks';
import { NetworkContext } from '../NetworkProvider';

const { MATOMO_TRACKING } = consts;

// eslint-disable-next-line complexity
export const HtmlScreen = ({ navigation, route }) => {
  const { isConnected } = useContext(NetworkContext);
  const query = route.params?.query ?? '';
  const queryVariables = route.params?.queryVariables ?? {};

  // Be tolerant: some backends put the HTML name in different fields
  const nameCandidate =
    queryVariables?.name || route.params?.name || route.params?.rootRouteName || route.params?.staticJsonName || route.params?.title || '';

  // normalize into a slug the backend expects, and map common human-readable names
  const slugifyName = (n) => {
    if (!n) return '';
    const map = {
      SmartVillageApp: 'smart-village-app',
      'Smart Village App': 'smart-village-app',
      Weiteres: 'weiteres',
      Feedback: 'feedback',
      Service: 'service',
      Mitmachen: 'mitmachen',
      Datenschutz: 'datenschutz',
      Impressum: 'impressum'
    };

    if (map[n]) return map[n];

    // basic slug: lowercase, trim, replace spaces/underscores with '-', remove invalid chars
    return n
      .toString()
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/_+/g, '-')
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const nameSlug = slugifyName(nameCandidate);
  const title = route.params?.title ?? '';
  const [refreshing, setRefreshing] = useState(false);
  const trackScreenViewAsync = useTrackScreenViewAsync();

  if (!query || !nameSlug) return <EmptyMessage title={texts.empty.content} />;

  const { data, loading, refetch } = useStaticContent({
    name: nameSlug,
    type: 'html',
    refreshTimeKey: `${query}-${nameSlug}`
  });

  // If we have network and no data (but not loading), try a refetch once to pick up newly inserted backend content
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (mounted && !loading && !data && isConnected) {
          await refetch?.();
        }
      } catch (e) {
        // ignore
      }
    })();
    return () => (mounted = false);
  }, [loading, data, isConnected, refetch]);

  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    try {
      console.debug('HtmlScreen - params:', { query, queryVariables, nameCandidate, nameSlug });
    } catch (e) {}
  }

  // NOTE: we cannot use the `useMatomoTrackScreenView` hook here, as we need the `title` dependency
  useEffect(() => {
    isConnected && title && trackScreenViewAsync(`${MATOMO_TRACKING.SCREEN_VIEW.HTML} / ${title}`);
  }, [title]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    isConnected && (await refetch?.());
    setRefreshing(false);
  }, [isConnected, refetch]);

  const subQuery = route.params?.subQuery ?? {};
  const rootRouteName = route.params?.rootRouteName ?? '';

  if (loading) {
    return <LoadingSpinner loading />;
  }

  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    try {
      console.debug('HtmlScreen - data present:', !!data, data ? (typeof data === 'string' ? data.slice(0, 200) : data) : null);
    } catch (e) {}
  }

  if (!data) return <EmptyMessage title={texts.empty.content} />;

  return (
    <SafeAreaViewFlex>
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
        <Wrapper>
          <HtmlView
            html={trimNewLines(data)}
            openWebScreen={
              navigation
                ? (param) => navigateWithSubQuery({ params: param, navigation, subQuery })
                : undefined
            }
            navigation={navigation}
          />
          <MultiButtonWithSubQuery {...{ navigation, rootRouteName, subQuery, title }} />
        </Wrapper>
      </ScrollView>
    </SafeAreaViewFlex>
  );
};

HtmlScreen.propTypes = {
  navigation: PropTypes.object.isRequired,
  route: PropTypes.object.isRequired
};
