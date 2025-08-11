import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { MailModule } from '../infrastructure/mail/mail.module';
import { ConfigurationModule } from 'src/config/config.module';

@Module({
  imports: [ConfigurationModule, MailModule],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
