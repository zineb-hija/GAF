import { namespace, secrets } from '../config/secrets';

const cfg = secrets[namespace];

export class BackendDataService {
  static async makeGraphQLRequest(query, variables = {}) {
    try {
      console.log('🔄 Requête backend:', query.substring(0, 100) + '...');
      
      const response = await fetch(`${cfg.serverUrl}${cfg.graphqlEndpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query,
          variables
        }),
        timeout: 30000 // 30 seconds timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      
      if (result.errors) {
        console.error('GraphQL errors:', result.errors);
        throw new Error(`GraphQL errors: ${result.errors.map(e => e.message).join(', ')}`);
      }

      return result.data;
    } catch (error) {
      console.error('BackendDataService error:', error);
      throw error;
    }
  }

  // Remplacer les requêtes complexes par des requêtes simples
  static async getEventRecords(variables = {}) {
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

    return await this.makeGraphQLRequest(query, { limit: variables.limit || 10 });
  }

  static async getPointsOfInterest(variables = {}) {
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

    return await this.makeGraphQLRequest(query, { limit: variables.limit || 10 });
  }

  static async getNewsItems(variables = {}) {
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

    return await this.makeGraphQLRequest(query, { limit: variables.limit || 10 });
  }

  static async getTours(variables = {}) {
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

    return await this.makeGraphQLRequest(query, { limit: variables.limit || 10 });
  }
}

export default BackendDataService;


