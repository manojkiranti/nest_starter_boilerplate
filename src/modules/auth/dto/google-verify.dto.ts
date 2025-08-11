import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleVerifyDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  code: string;
}
