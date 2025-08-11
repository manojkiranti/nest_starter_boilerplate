import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Feedback } from '../entities/feedback.entity';
import { CreateFeedbackDto } from '../dto/feedback.dto';
import { UploadService } from 'src/modules/upload/upload.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ConfigurationService } from 'src/config/configuration.service';

@Injectable()
export class FeedbackService {
  constructor(
    private readonly cfg: ConfigurationService,
    @InjectQueue('slack') private readonly slackQueue: Queue,
    @InjectRepository(Feedback)
    private readonly feedbackRepo: Repository<Feedback>,
    private readonly uploadService: UploadService,
  ) {}

  async createFeedback(
    dto: CreateFeedbackDto,
    file?: Express.Multer.File,
    userId?: string,
    userEmail?: string,
  ): Promise<Feedback> {
    let uploadId: string | undefined;
    let attachmentUrl: string | undefined;

    if (file) {
      const upload = await this.uploadService.upload(
        file,
        userId,
        dto.moduleName || 'feedback',
      );
      uploadId = upload.id;
      attachmentUrl = upload.url;
    }

    const feedback = this.feedbackRepo.create({
      ...dto,
      attachmentUrl,
      uploadId,
    });

    void this.slackQueue.add(
      'send_slack_message',
      {
        channel: this.cfg.slackFeedbackChannel,
        message: `:mega: *New Feedback Received* from ${userEmail}

*📝 Subject:* ${dto.feedbackSubject}
*📂 Type:* ${dto.feedbackType}

*🗒️ Details:*
${dto.feedbackDetail}

*📎 Attachment:* ${attachmentUrl || 'None provided'}
`,
      },
      {
        attempts: 5, // Retry 5 times on failure
        backoff: { type: 'fixed', delay: 5 * 60 * 1000 }, // 5 minutes (300,000ms)
      },
    );

    return this.feedbackRepo.save(feedback);
  }
}
