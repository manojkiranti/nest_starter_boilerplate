import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { EmailService } from 'src/email/email.service';

@Processor('email', { concurrency: 2, limiter: { duration: 10000, max: 20 } })
export class EmailProcessor extends WorkerHost {
  logger = new Logger('Email Queue');

  constructor(private readonly emailService: EmailService) {
    super();
  }

  async process(job: Job) {
    switch (job.name) {
      case 'email_registration':
        await this.emailService.sendRegistrationEmail(
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          job.data.to,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          job.data.verifyUrl,
        );
        break;
      case 'send_preliminary':
        const buffer = Buffer.from(job.data.pdfBuffer, 'base64');
        
        await this.emailService.sendPreliminaryAssessment(
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          job.data.to,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          job.data.name,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
          buffer,
        );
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
