import { AbstractEntity } from 'src/common/entities/abstract.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { Upload } from 'src/modules/upload/entities/upload.entity';
@Entity({ name: 'user_profiles' })
export class UserProfileEntity extends AbstractEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @ManyToOne(() => Upload, { nullable: true, eager: false })
  @JoinColumn({ name: 'avatar_id' })
  upload?: Upload;

  @Column({ name: 'bio', nullable: true, type: 'text' })
  bio: string;

  @OneToOne(() => UserEntity, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;
}
