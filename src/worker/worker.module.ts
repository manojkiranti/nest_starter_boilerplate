import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { EmailProcessor } from './process/email.processor';
import { EmailQueueEventsListener } from './events/email-queue.events';
import { EmailModule } from 'src/email/email.module';
import { SlackModule } from 'src/infrastructure/slack/slack.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'email',
    }),
    EmailModule,
    SlackModule,
  ],
  providers: [EmailProcessor, EmailQueueEventsListener],
  exports: [BullModule],
})
export class WorkersModule {}
