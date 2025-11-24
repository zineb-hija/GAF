import { useNavigation } from '@react-navigation/native';
import React, { useContext } from 'react';
import { View } from 'react-native';

import { texts } from '../config';
import { useHomeRefresh, useStaticContent } from '../hooks';
import { SettingsContext } from '../SettingsProvider';
import { ScreenName } from '../types';

import { Button } from './Button';
import { SectionHeader } from './SectionHeader';
import { Wrapper } from './Wrapper';

type TButton = {
  params?: any;
  routeName: ScreenName;
  title: string;
};

export const HomeButtons = ({ publicJsonFile }: { publicJsonFile: string }) => {
  const navigation = useNavigation();
  const { globalSettings } = useContext(SettingsContext);

  const { data, loading, refetch } = useStaticContent<TButton[]>({
    refreshTimeKey: `publicJsonFile-${publicJsonFile}`,
    name: publicJsonFile,
    type: 'json'
  });

  useHomeRefresh(refetch);

  console.log('HomeButtons - loading:', loading, 'data:', data);

  // Temporairement supprimé pour debug
  // if (loading) return null;

  const { sections = {} } = globalSettings;
  const { headlineButtons = texts.homeTitles.buttons } = sections;

  // Fallback buttons si pas de données du serveur
  const fallbackButtons = [
    { title: 'Nouvelles', routeName: 'NewsItems' as any, params: {} },
    { title: 'Événements', routeName: 'EventRecords' as any, params: {} },
    { title: 'Lieux d\'intérêt', routeName: 'PointsOfInterest' as any, params: {} },
    { title: 'Tours', routeName: 'Tours' as any, params: {} }
  ];

  const buttonsToShow = data && data.length > 0 ? data : fallbackButtons;

  return (
    <View>
      <SectionHeader title={headlineButtons} />
      <Wrapper>
        {buttonsToShow?.map((item, index) => (
          <Button
            key={`${item.title}-${index}`}
            onPress={() => navigation.navigate(item.routeName, item.params)}
            title={item.title}
          />
        ))}
      </Wrapper>
    </View>
  );
};
