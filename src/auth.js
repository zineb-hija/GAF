import * as SecureStore from 'expo-secure-store';
import { namespace, secrets } from './config/secrets';

const ACCESS_TOKEN_KEY = 'ACCESS_TOKEN';
const ACCESS_TOKEN_EXPIRE_TIME = 'ACCESS_TOKEN_EXPIRE_TIME';

export const isTokenValid = async () => {
  const expire = await SecureStore.getItemAsync(ACCESS_TOKEN_EXPIRE_TIME);
  if (!expire) return false;
  return Math.floor(Date.now() / 1000) < parseInt(expire, 10);
};

export const auth = async () => {
  if (await isTokenValid()) {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  }

  const cfg = secrets[namespace];
  
  // Essayer d'abord le token direct
  const directToken = cfg.directToken;
  
  if (directToken) {
    console.log('🔑 Tentative avec token direct:', directToken.substring(0, 20) + '...');
    // Stocker le token direct
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, directToken);
    const expireTime = Math.floor(Date.now() / 1000) + (24 * 3600); // 24 heures
    await SecureStore.setItemAsync(ACCESS_TOKEN_EXPIRE_TIME, expireTime.toString());
    console.log('✅ Token direct enregistré avec succès');
    return directToken;
  }

  // Fallback vers OAuth si pas de token direct
  console.log('🔄 Tentative d\'authentification OAuth...');
  const params = new URLSearchParams();
  params.append('grant_type', cfg.oAuthGrantType);
  params.append('client_id', cfg.oAuthClientId);
  params.append('client_secret', cfg.oAuthClientSecret);

  try {
    const url = `${cfg.serverUrl}${cfg.oAuthTokenEndpoint}`;
    console.log('🔍 Tentative de connexion OAuth à:', url);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });

    const text = await response.text();
    console.log('🔍 Réponse OAuth:', text.substring(0, 200) + '...');
    
    if (!text.trim().startsWith('{')) {
      console.error('❌ Réponse inattendue du serveur OAuth:', text);
      return null;
    }

    const json = JSON.parse(text);
    if (json.access_token) {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, json.access_token);
      const expireTime = Math.floor(Date.now() / 1000) + (json.expires_in || 3600);
      await SecureStore.setItemAsync(ACCESS_TOKEN_EXPIRE_TIME, expireTime.toString());
      console.log('✅ Token OAuth enregistré avec succès');
      return json.access_token;
    }

    console.error('❌ Aucun access_token trouvé dans la réponse OAuth:', json);
    return null;
  } catch (err) {
    console.error('❌ Erreur lors de la requête OAuth:', err);
    return null;
  }
};

export default { auth, isTokenValid };
