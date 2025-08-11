// src/modules/feedback/dtos/create-feedback.dto.ts

import { IsEnum, IsOptional, IsString } from 'class-validator';
import { FeedbackType } from '../entities/feedback.entity';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFeedbackDto {
  @ApiProperty()
  @IsString()
  feedbackSubject: string;

  @ApiProperty({ enum: FeedbackType })
  @IsEnum(FeedbackType)
  feedbackType: FeedbackType.CRITICAL_CHANGE;

  @ApiProperty()
  @IsString()
  feedbackDetail: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  moduleName?: string;

  @ApiProperty({ type: 'string', format: 'binary', required: false })
  file?: any;
}
