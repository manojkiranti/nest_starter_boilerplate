import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigurationModule } from 'src/config/config.module';
import { SlackService } from './slack.service';
import { SlackProcessor } from './processor/slack.processor';

@Module({
  imports: [BullModule.registerQueue({ name: 'slack' }), ConfigurationModule],
  providers: [SlackService, SlackProcessor],
  exports: [SlackService, BullModule],
})
export class SlackModule {}
