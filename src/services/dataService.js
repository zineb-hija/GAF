import { auth } from '../auth';
import { namespace, secrets } from '../config/secrets';

const cfg = secrets[namespace];

export class DataService {
  static async makeGraphQLRequest(query, variables = {}) {
    try {
      // Mode test sans authentification
      const TEST_MODE = true; // Changez à false quand l'auth fonctionne
      
      let headers = {
        'Content-Type': 'application/json'
      };
      
      if (!TEST_MODE) {
        const token = await auth();
        if (!token) {
          throw new Error('No authentication token available');
        }
        headers['Authorization'] = `Bearer ${token}`;
        console.log('🔑 Using token:', token.substring(0, 20) + '...');
      } else {
        console.log('🧪 Mode test - sans authentification');
      }

      const response = await fetch(`${cfg.serverUrl}${cfg.graphqlEndpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query,
          variables
        }),
        timeout: 30000 // 30 seconds timeout
      });

      console.log('🔍 GraphQL Response Status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ HTTP Error:', response.status, errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const responseText = await response.text();
      console.log('🔍 GraphQL Response Text:', responseText.substring(0, 200) + '...');
      
      if (!responseText.trim()) {
        throw new Error('Empty response from server');
      }

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ JSON Parse Error:', parseError);
        console.error('❌ Response text:', responseText);
        throw new Error(`JSON Parse Error: ${parseError.message}`);
      }
      
      if (result.errors) {
        console.error('GraphQL errors:', result.errors);
        throw new Error(`GraphQL errors: ${result.errors.map(e => e.message).join(', ')}`);
      }

      return result.data;
    } catch (error) {
      console.error('DataService error:', error);
      throw error;
    }
  }

  // Récupérer les points d'intérêt
  static async getPointsOfInterest(limit = 10) {
    const query = `
      query PointsOfInterest($limit: Int) {
        pointsOfInterest(limit: $limit) {
          id
          name
          category {
            id
            name
          }
          description
          mediaContents {
            id
            contentType
            captionText
            sourceUrl {
              id
              url
            }
          }
          addresses {
            id
            city
            street
            zip
            kind
          }
          contact {
            id
            firstName
            lastName
            phone
            email
          }
        }
      }
    `;

    return await this.makeGraphQLRequest(query, { limit });
  }

  // Récupérer les événements
  static async getEventRecords(limit = 10) {
    const query = `
      query EventRecords($limit: Int) {
        eventRecords(limit: $limit) {
          id
          title
          listDate
          mediaContents {
            id
            contentType
            captionText
            sourceUrl {
              id
              url
            }
          }
          addresses {
            id
            city
            street
            zip
            geoLocation {
              id
              latitude
              longitude
            }
          }
          date {
            id
            dateStart
            dateEnd
            timeStart
            timeEnd
          }
        }
      }
    `;

    return await this.makeGraphQLRequest(query, { limit });
  }

  // Récupérer les actualités
  static async getNewsItems(limit = 10) {
    const query = `
      query NewsItems($limit: Int) {
        newsItems(limit: $limit) {
          id
          title
          publishedAt
          contentBlocks {
            id
            title
            intro
            body
            mediaContents {
              id
              contentType
              captionText
              sourceUrl {
                id
                url
              }
            }
          }
          dataProvider {
            id
            name
            logo {
              id
              url
            }
          }
        }
      }
    `;

    return await this.makeGraphQLRequest(query, { limit });
  }

  // Récupérer les tours
  static async getTours(limit = 10) {
    const query = `
      query Tours($limit: Int) {
        tours(limit: $limit) {
          id
          name
          category {
            id
            name
          }
          description
          mediaContents {
            id
            contentType
            captionText
            sourceUrl {
              id
              url
            }
          }
          addresses {
            id
            city
            street
            zip
            kind
          }
          contact {
            id
            firstName
            lastName
            phone
            email
          }
        }
      }
    `;

    return await this.makeGraphQLRequest(query, { limit });
  }
}

export default DataService;
