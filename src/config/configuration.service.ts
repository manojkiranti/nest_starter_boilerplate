// src/config/configuration.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ConfigurationService {
  private readonly logger = new Logger(ConfigurationService.name);
  constructor(private readonly configService: ConfigService) {}

  get appSecret(): string {
    return this.configService.getOrThrow<string>('APP_SECRET');
  }

  get nodeEnv(): string {
    return this.configService.get<string>('NODE_ENV', 'development');
  }

  get isProduction(): boolean {
    /**
     * TODO: enable verifying environment
     */
    return this.nodeEnv === 'production';
  }

  get dbHost(): string {
    return this.configService.getOrThrow<string>('DATABASE_HOST');
  }

  get dbPort(): number {
    return this.configService.getOrThrow<number>('DATABASE_PORT') || 5432;
  }

  get dbUser(): string {
    return this.configService.getOrThrow<string>('DATABASE_USER');
  }

  get dbPassword(): string {
    return this.configService.getOrThrow<string>('DATABASE_PASS');
  }

  get dbName(): string {
    return this.configService.getOrThrow<string>('DATABASE_NAME');
  }

  // get redisURL(): string {
  //   return this.configService.getOrThrow<string>('REDIS_URL');
  // }

  // get redisHost(): string {
  //   return this.configService.getOrThrow<string>('REDIS_HOST');
  // }

  // get redisPort(): number {
  //   return (
  //     parseInt(this.configService.getOrThrow<string>('REDIS_PORT')) || 6379
  //   );
  // }

  // get redisPassword(): string {
  //   return this.configService.getOrThrow<string>('REDIS_PASSWORD');
  // }
  // get redisSSL(): boolean {
  //   const redisSSL = this.configService.getOrThrow<string>('REDIS_SSL');
  //   return redisSSL.toLowerCase() === 'true';
  // }

  get mailProvider(): string {
    return this.configService.getOrThrow<string>('MAIL_PROVIDER');
  }


  get mailHost(): string {
    return this.configService.getOrThrow<string>('MAIL_HOST');
  }

  get mailPort(): number {
    return this.configService.getOrThrow<number>('MAIL_PORT') || 2525;
  }

  get mailUser(): string {
    return this.configService.getOrThrow<string>('MAIL_USER');
  }

  get mailPassword(): string {
    return this.configService.getOrThrow<string>('MAIL_PASSWORD');
  }

  get allowedEmailDomains(): string[] {
    return this.configService
      .getOrThrow<string>('ALLOWED_EMAIL_DOMAINS')
      .split(',');
  }

  get domainHost(): string {
    return this.configService.getOrThrow<string>('DOMAIN_HOST');
  }


  get redirectUri(): string {
    return this.configService.getOrThrow<string>('REDIRECT_URI');
  }

  get googleClientId(): string {
    return this.configService.getOrThrow<string>('GOOGLE_CLIENT_ID');
  }

  get googleClientSecret(): string {
    return this.configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET');
  }

  get googleLocation(): string {
    return this.configService.getOrThrow<string>('GOOGLE_LOCATION');
  }

  get applicationInsightsConnectionString(): string {
    return this.configService.getOrThrow<string>(
      'APPLICATIONINSIGHTS_CONNECTION_STRING',
    );
  }

  get googleClientEmail(): string {
    return this.configService.getOrThrow<string>('GOOGLE_CLIENT_EMAIL');
  }

  get googlePrivateKey(): string {
    return this.configService.getOrThrow<string>('GOOGLE_PRIVATE_KEY');
  }

  get googleProjectId(): string {
    return this.configService.getOrThrow<string>('GOOGLE_PROJECT_ID');
  }
  

  get azureStorageAccountName(): string {
    return this.configService.getOrThrow<string>('AZURE_STORAGE_ACCOUNT_NAME');
  }

  get azureStorageAccountKey(): string {
    return this.configService.getOrThrow<string>('AZURE_STORAGE_ACCOUNT_KEY');
  }

  get azureStorageContainerName(): string {
    return this.configService.getOrThrow<string>(
      'AZURE_STORAGE_CONTAINER_NAME',
    );
  }

  get slackToken(): string {
    // eslint-disable-next-line prettier/prettier
    return this.configService.getOrThrow<string>('SLACK_TOKEN');
  }

  get slackFeedbackChannel(): string {
    return this.configService.getOrThrow<string>('SLACK_FEEDBACK_CHANNEL');
  }

  get staticApiToken(): string {
    return this.configService.getOrThrow<string>('STATIC_API_TOKEN');
  }


}
