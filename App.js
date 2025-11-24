import * as Sentry from '@sentry/react-native';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { MainApp } from './src';
import { auth } from './src/auth';
import { namespace, secrets } from './src/config/secrets';

const sentryApi = secrets[namespace]?.sentryApi;
const hasSentry = Boolean(sentryApi && sentryApi.dsn);

if (hasSentry) {
  Sentry.init({
    dsn: sentryApi.dsn,
    enabled: !__DEV__,
  });
}

// Garde l'écran de splash visible pendant le chargement
SplashScreen.preventAutoHideAsync();

const App = () => {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    // Test de connectivité simple
    const testConnectivity = async () => {
      const cfg = secrets[namespace];
      const testUrl = `${cfg.serverUrl}/health`; // ou un endpoint simple
      console.log('🔍 Test de connectivité vers:', testUrl);
      
      try {
        const response = await fetch(testUrl, { 
          method: 'GET',
          timeout: 5000 
        });
        console.log('✅ Test connectivité - Status:', response.status);
      } catch (err) {
        console.log('❌ Test connectivité échoué:', err.message);
        console.log('💡 Vérifiez que votre backend tourne sur', cfg.serverUrl);
        console.log('💡 Sur appareil physique, ajoutez "backendHost": "VOTRE_IP_PC" dans app.json -> expo.extra');
      }
    };
    
    testConnectivity();
    
    // Réexécute auth() quand l'app revient au premier plan
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        auth();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView>
      <MainApp />
    </GestureHandlerRootView>
  );
};

export default hasSentry ? Sentry.wrap(App) : App;
