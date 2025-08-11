import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Feedback } from '../entities/feedback.entity';
import { CreateFeedbackDto } from '../dto/feedback.dto';
import { UploadService } from 'src/modules/upload/upload.service';
// import { InjectQueue } from '@nestjs/bullmq';
// import { Queue } from 'bullmq';
import { ConfigurationService } from 'src/config/configuration.service';

@Injectable()
export class FeedbackService {
  constructor(
    private readonly cfg: ConfigurationService,
    // @InjectQueue('slack') private readonly slackQueue: Queue,
    @InjectRepository(Feedback)
    private readonly feedbackRepo: Repository<Feedback>,
    private readonly uploadService: UploadService,
  ) {}

 
}
