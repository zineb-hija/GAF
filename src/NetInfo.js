import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';

import { namespace, secrets } from './config';
import { TIMEOUT_CONFIG } from './config/timeoutConfig';

// https://github.com/react-native-community/react-native-netinfo#netinfoconfiguration
NetInfo.configure({
  useNativeReachability: false,
  reachabilityUrl: `${secrets[namespace].serverUrl}/generate_204`,
  reachabilityShouldRun: () => AppState.currentState === 'active',
  reachabilityTest: async (response) => response.status === 204,
  reachabilityLongTimeout: TIMEOUT_CONFIG.NETWORK.REACHABILITY_LONG_TIMEOUT,
  reachabilityShortTimeout: TIMEOUT_CONFIG.NETWORK.REACHABILITY_SHORT_TIMEOUT,
  reachabilityRequestTimeout: TIMEOUT_CONFIG.NETWORK.REACHABILITY_REQUEST_TIMEOUT
});

export default NetInfo;
