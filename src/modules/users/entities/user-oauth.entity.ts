import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
@Entity({ name: 'user_oauth' })
export class UserOAuth {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => UserEntity, (user) => user.oauthProviders, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ type: 'varchar' })
  provider: string; // e.g., 'google', 'facebook'

  @Column({ name: 'provider_id', type: 'varchar', unique: true })
  providerId: string; // Unique ID from OAuth provider

  @Column({ name: 'profile_picture', type: 'varchar', nullable: true })
  profilePicture: string | null;

  @Column({ name: 'access_token', type: 'text', nullable: true })
  accessToken: string | null; // Optional

  @Column({ name: 'token_expires_at', type: 'timestamp', nullable: true })
  tokenExpiresAt: Date | null;
}
