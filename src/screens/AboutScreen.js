import PropTypes from 'prop-types';
import React from 'react';

import { About } from '../components';
import { SafeAreaViewFlex } from '../components/SafeAreaViewFlex';
import { consts } from '../config';
import { useMatomoTrackScreenView } from '../hooks';

const { MATOMO_TRACKING } = consts;

export const AboutScreen = ({ navigation }) => {
  useMatomoTrackScreenView(MATOMO_TRACKING.SCREEN_VIEW.MORE);

  return (
    <SafeAreaViewFlex>
      <About navigation={navigation} withSettings />
    </SafeAreaViewFlex>
  );
};

AboutScreen.propTypes = {
  navigation: PropTypes.object.isRequired
};
