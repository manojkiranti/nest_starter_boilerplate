import { Expose } from 'class-transformer';

export class UserProfileDto {
  @Expose()
  bio: string;

  @Expose()
  avatarId?: number;
}