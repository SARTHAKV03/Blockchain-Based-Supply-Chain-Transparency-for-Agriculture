// Configuration service for managing app settings
interface AppConfig {
  api: {
    baseUrl: string;
    timeout: number;
    version: string;
  };
  blockchain: {
    networkUrl: string;
    chainId: number;
    contracts: {
      supplyChain: string;
      productRegistry: string;
      userRegistry: string;
      events: string;
    };
  };
  features: {
    blockchain: boolean;
    analytics: boolean;
    mobile: boolean;
    iot: boolean;
    i18n: boolean;
  };
  app: {
    name: string;
    version: string;
    environment: string;
  };
  external: {
    mapsApiKey: string;
    storageBucket: string;
    notificationVapidKey: string;
  };
}

class ConfigService {
  private config: AppConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): AppConfig {
    return {
      api: {
        baseUrl: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api',
        timeout: 30000,
        version: 'v1',
      },
      blockchain: {
        networkUrl: process.env.REACT_APP_BLOCKCHAIN_NETWORK_URL || 'http://localhost:8545',
        chainId: parseInt(process.env.REACT_APP_CHAIN_ID || '1337'),
        contracts: {
          supplyChain: process.env.REACT_APP_SUPPLY_CHAIN_CONTRACT || '',
          productRegistry: process.env.REACT_APP_PRODUCT_REGISTRY_CONTRACT || '',
          userRegistry: process.env.REACT_APP_USER_REGISTRY_CONTRACT || '',
          events: process.env.REACT_APP_EVENTS_CONTRACT || '',
        },
      },
      features: {
        blockchain: process.env.REACT_APP_ENABLE_BLOCKCHAIN === 'true',
        analytics: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
        mobile: process.env.REACT_APP_ENABLE_MOBILE === 'true',
        iot: process.env.REACT_APP_ENABLE_IOT === 'true',
        i18n: process.env.REACT_APP_ENABLE_I18N === 'true',
      },
      app: {
        name: process.env.REACT_APP_NAME || 'AgriChain',
        version: process.env.REACT_APP_VERSION || '1.0.0',
        environment: process.env.REACT_APP_ENVIRONMENT || 'development',
      },
      external: {
        mapsApiKey: process.env.REACT_APP_MAPS_API_KEY || '',
        storageBucket: process.env.REACT_APP_STORAGE_BUCKET || '',
        notificationVapidKey: process.env.REACT_APP_NOTIFICATION_VAPID_KEY || '',
      },
    };
  }

  // Getters for different config sections
  get api() {
    return this.config.api;
  }

  get blockchain() {
    return this.config.blockchain;
  }

  get features() {
    return this.config.features;
  }

  get app() {
    return this.config.app;
  }

  get external() {
    return this.config.external;
  }

  // Feature flag helpers
  isFeatureEnabled(feature: keyof AppConfig['features']): boolean {
    return this.config.features[feature];
  }

  isDevelopment(): boolean {
    return this.config.app.environment === 'development';
  }

  isProduction(): boolean {
    return this.config.app.environment === 'production';
  }

  // Update config dynamically (useful for runtime configuration)
  updateConfig(updates: Partial<AppConfig>): void {
    this.config = { ...this.config, ...updates };
  }

  // Validate required configuration
  validate(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.config.api.baseUrl) {
      errors.push('API base URL is required');
    }

    if (this.features.blockchain) {
      if (!this.blockchain.networkUrl) {
        errors.push('Blockchain network URL is required when blockchain is enabled');
      }
      if (!this.blockchain.contracts.supplyChain) {
        errors.push('Supply chain contract address is required when blockchain is enabled');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Get configuration summary for debugging
  getSummary(): Record<string, any> {
    return {
      environment: this.app.environment,
      version: this.app.version,
      apiUrl: this.api.baseUrl,
      blockchainEnabled: this.features.blockchain,
      featuresEnabled: Object.entries(this.features)
        .filter(([, enabled]) => enabled)
        .map(([feature]) => feature),
    };
  }
}

// Create singleton instance
export const configService = new ConfigService();

// Export for use in other modules
export default configService;