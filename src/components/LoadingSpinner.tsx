import React from 'react';
import { ActivityIndicator } from 'react-native';

import { colors } from '../config';

import { LoadingContainer } from './LoadingContainer';

type Props = {
  loading?: boolean;
};

export const LoadingSpinner = ({ loading }: Props) =>
  loading ? (
    <LoadingContainer>
      <ActivityIndicator color={colors.refreshControl} />
    </LoadingContainer>
  ) : null;
