import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';

import { join } from 'path';
import { ConfigurationModule } from 'src/config/config.module';
import { ConfigurationService } from 'src/config/configuration.service';

@Module({
  imports: [
    ConfigurationModule,
    MailerModule.forRootAsync({
      imports: [ConfigurationModule],
      inject: [ConfigurationService],
      // eslint-disable-next-line @typescript-eslint/require-await
      useFactory: async (cfg: ConfigurationService) => ({
        transport: {
          host: cfg.mailHost,
          port: Number(cfg.mailPort),
          auth: {
            user: cfg.mailUser,
            pass: cfg.mailPassword,
          },
        },
        defaults: {
          from: '"No Reply" <no-reply@test.com>',
        },
        template: {
          dir: join(__dirname, './templates'), // Ensure this path is correct in your compiled code
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [],
  exports: [MailerModule],
})
export class MailModule {}
