import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { ConfigurationService } from './configuration.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      validationSchema: Joi.object({
        APP_SECRET: Joi.string().required(),
        DATABASE_HOST: Joi.string().required(),
        DATABASE_PORT: Joi.number().default(5432),
        DATABASE_USER: Joi.string().required(),
        DATABASE_PASS: Joi.string().required(),
        DATABASE_NAME: Joi.string().required(),
        // REDIS_URL: Joi.string().required(),
        // REDIS_HOST: Joi.string().required(),
        // REDIS_PORT: Joi.number().default(6379),
        // REDIS_PASSWORD: Joi.string().required(),
        MAIL_HOST: Joi.string().required(),
        MAIL_PORT: Joi.number().required(),
        MAIL_USER: Joi.string().required(),
        MAIL_PASSWORD: Joi.string().required(),
        ALLOWED_EMAIL_DOMAINS: Joi.string().required(),
        DOMAIN_HOST: Joi.string().required(),
        MAIL_PROVIDER: Joi.string().valid('sendgrid', 'mailtrap').required(),
        REDIRECT_URI: Joi.string().required(),
        GOOGLE_CLIENT_ID: Joi.string().required(),
        GOOGLE_CLIENT_SECRET: Joi.string().required(),
        GOOGLE_LOCATION: Joi.string().required(),
        APPLICATIONINSIGHTS_CONNECTION_STRING: Joi.string().required(),
        GOOGLE_CLIENT_EMAIL: Joi.string().required(),
        GOOGLE_PRIVATE_KEY: Joi.string().required(),
        GOOGLE_PROJECT_ID: Joi.string().required(),

        AZURE_STORAGE_ACCOUNT_NAME: Joi.string().required(),
        AZURE_STORAGE_ACCOUNT_KEY: Joi.string().required(),
        AZURE_STORAGE_CONTAINER_NAME: Joi.string().required(),

        SLACK_TOKEN: Joi.string().required(),
        SLACK_FEEDBACK_CHANNEL: Joi.string().required(),

        STATIC_API_TOKEN: Joi.string().required(),

        GOOGLE_API_KEY: Joi.string().required(),



      }),
    }),
  ],
  providers: [ConfigurationService],
  exports: [ConfigurationService],
})
export class ConfigurationModule {}
