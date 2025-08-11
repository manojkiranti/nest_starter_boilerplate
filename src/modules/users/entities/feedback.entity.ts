// src/modules/feedback/entities/feedback.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Upload } from 'src/modules/upload/entities/upload.entity';

export enum FeedbackType {
  CRITICAL_CHANGE = 'critical_change',
  SUGGESTION = 'suggestion',
}

@Entity('feedback')
export class Feedback {
  @PrimaryGeneratedColumn()
  id: string;

  @Column({ type: 'varchar', length: 255 })
  feedbackSubject: string;

  @Column({
    type: 'enum',
    enum: FeedbackType,
    default: FeedbackType.SUGGESTION,
  })
  feedbackType: FeedbackType;

  @Column({ type: 'text' })
  feedbackDetail: string;

  @Column({ nullable: true })
  attachmentUrl?: string;

  @Column({ nullable: true })
  uploadId?: string;

  @ManyToOne(() => Upload, { nullable: true, eager: false })
  @JoinColumn({ name: 'uploadId' })
  upload?: Upload;

  @CreateDateColumn()
  createdAt: Date;
}
