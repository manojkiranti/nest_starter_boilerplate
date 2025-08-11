import {
  QueueEventsListener,
  QueueEventsHost,
  OnQueueEvent,
} from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';

@QueueEventsListener('email')
export class EmailQueueEventsListener extends QueueEventsHost {
  logger = new Logger('Email Queue');

  @OnQueueEvent('added')
  onAdded(job: { jobId: string; name: string }) {
    this.logger.log(`Job ${job.jobId} of type ${job.name} has been added`);
  }
}
