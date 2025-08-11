import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';

import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { getDatabaseConfig } from './config/database.config';
import { getCacheConfig } from './config/cache.config';
import { SchedulerModule } from './scheduler/scheduler.module';
// import { BullModule } from '@nestjs/bullmq';
import { MailModule } from './infrastructure/mail/mail.module';
// import { WorkersModule } from './worker/worker.module';
import { EmailModule } from './email/email.module';
import { ConfigurationModule } from './config/config.module';
import { ConfigurationService } from './config/configuration.service';
import { PdfModule } from './infrastructure/pdf/pdf.module';
import { GoogleModule } from './infrastructure/google/google.module';
import { AzureModule } from './infrastructure/azure/azure.module';
import { UploadModule } from './modules/upload/upload.module';
import { SlackModule } from './infrastructure/slack/slack.module';
import { GoogleDriveModule } from './modules/google-drive/google-drive.module';

@Module({
  imports: [
    ConfigurationModule,
    CacheModule.registerAsync({
      isGlobal: true,
      imports: [ConfigurationModule],
      inject: [ConfigurationService],
      useFactory: getCacheConfig,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveStaticOptions: {
        fallthrough: false,
      },
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigurationModule],
      inject: [ConfigurationService],
      useFactory: getDatabaseConfig,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // milliseconds
        limit: 60, // total request
      },
    ]),
    ScheduleModule.forRoot(),
    // BullModule.forRootAsync({
    //   imports: [ConfigurationModule],
    //   inject: [ConfigurationService],
    //   // eslint-disable-next-line @typescript-eslint/require-await
    //   useFactory: async (cfg: ConfigurationService) => ({
    //     connection: {
    //       host: cfg.redisHost,
    //       port: cfg.redisPort,
    //       ...(cfg.isProduction && {
    //         password: cfg.redisPassword,
    //         tls: { rejectUnauthorized: false },
    //       }),
    //     },
    //     defaultJobOptions: {
    //       attempts: 3,
    //       removeOnComplete: 1000,
    //       removeOnFail: 3000,
    //       backoff: 2000,
    //     },
    //   }),
    // }),

    MailModule,
    AzureModule,
    SlackModule,
    SchedulerModule,
    UsersModule,
    AuthModule,
    UploadModule,
    PdfModule,
    GoogleDriveModule,
    // WorkersModule,
    EmailModule,
    GoogleModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
