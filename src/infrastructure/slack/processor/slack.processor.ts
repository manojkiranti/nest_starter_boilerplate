import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { SlackService } from '../slack.service';
import { ConfigurationService } from 'src/config/configuration.service';

interface SlackMessage {
  channel: string;
  message: string;
}

@Processor('slack', { concurrency: 2, limiter: { duration: 10000, max: 20 } })
export class SlackProcessor extends WorkerHost {
  logger = new Logger('Slack Queue');

  constructor(
    private readonly slackService: SlackService,
    private readonly cfg: ConfigurationService,
  ) {
    super();
  }

  async process(job: Job<SlackMessage>) {
    switch (job.name) {
      case 'send_slack_message':
        await this.slackService.postMessage(job.data.channel, job.data.message);
        break;
      default:
        this.logger.error(`Unknown job type ${job.name}`);
        return null;
    }
  }

  @OnWorkerEvent('active')
  onAdded(job: Job) {
    this.logger.log(`Got a new job id:${job.id} on ${job.name}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job with id ${job.id} on ${job.name} COMPLETED`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job) {
    this.logger.warn(`Job with id ${job.id}  on ${job.name} FAILED`);
    this.logger.log(`Attempt Number ${job.attemptsMade}`);
  }
}
