// Centralized timeout configuration for the app
// This helps manage all network timeout settings in one place

export const TIMEOUT_CONFIG = {
  // Main GraphQL requests timeout
  GRAPHQL_TIMEOUT: 30000, // 30 seconds
  
  // Network reachability timeouts
  NETWORK: {
    REACHABILITY_LONG_TIMEOUT: 30 * 1000,    // 30s
    REACHABILITY_SHORT_TIMEOUT: 10 * 1000,   // 10s
    REACHABILITY_REQUEST_TIMEOUT: 8 * 1000,  // 8s
  },
  
  // HTTP request timeouts
  HTTP: {
    DEFAULT_TIMEOUT: 30000,  // 30 seconds
    UPLOAD_TIMEOUT: 60000,   // 60 seconds for file uploads
    DOWNLOAD_TIMEOUT: 45000, // 45 seconds for downloads
  },
  
  // Apollo Client timeouts
  APOLLO: {
    DEFAULT_TIMEOUT: 30000, // 30 seconds
    QUERY_TIMEOUT: 30000,   // 30 seconds
    MUTATION_TIMEOUT: 45000, // 45 seconds for mutations
  }
};

// Helper function to create timeout configuration for fetch requests
export const createTimeoutConfig = (timeout = TIMEOUT_CONFIG.HTTP.DEFAULT_TIMEOUT) => ({
  timeout
});

// Helper function to create Apollo Client timeout configuration
export const createApolloTimeoutConfig = (timeout = TIMEOUT_CONFIG.APOLLO.DEFAULT_TIMEOUT) => ({
  fetchOptions: {
    timeout
  },
  fetch: (uri, options) => {
    return fetch(uri, {
      ...options,
      timeout
    });
  }
});

export default TIMEOUT_CONFIG;




