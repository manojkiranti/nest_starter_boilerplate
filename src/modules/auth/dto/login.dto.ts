import { Expose, Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { DesignationMiniDto } from 'src/modules/users/dto/designation.dto';

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT access token' })
  @Expose()
  accessToken: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty()
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  phone: string | null;

  @ApiProperty()
  @Expose()
  is2FAEnabled: boolean;

  @ApiProperty()
  @Expose()
  isSuperuser: boolean;

  @ApiProperty()
  @Expose()
  isActive: boolean;

  @ApiProperty()
  @Expose()
  tempToken: string | null;

  @ApiProperty()
  @Expose()
  roles: string[];

  @ApiProperty({ description: 'ID of the user' })
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access
  @Transform(({ obj }) => obj.id)
  @Expose()
  userId: number;

  @ApiProperty({ type: DesignationMiniDto, nullable: true })
  @Expose()
  @Type(() => DesignationMiniDto)
  designation: DesignationMiniDto | null;
}

export class LoginRequestDto {
  @ApiProperty({
    description: 'The email of the user',
    example: 'jhondeo@example.com',
  })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'password of the user',
    example: '**********',
  })
  @IsNotEmpty()
  password: string;
}
