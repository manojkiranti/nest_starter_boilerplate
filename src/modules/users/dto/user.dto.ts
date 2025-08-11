import { Expose, Type } from 'class-transformer';
import { UserProfileDto } from './user-profile.dto';
export class UserDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  email: string;

  @Expose()
  phone: string;

  @Expose()
  @Type(() => UserProfileDto)
  profile: UserProfileDto;
}
