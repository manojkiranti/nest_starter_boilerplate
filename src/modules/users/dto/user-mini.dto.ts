import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { DesignationMiniDto } from './designation.dto';

export class UserMiniDto {
  @ApiProperty()
  @Expose()
  id: number;

  @ApiProperty({ nullable: true })
  @Expose()
  name: string;

  @ApiProperty()
  @Expose()
  email: string;

  @ApiProperty()
  @Expose()
  phone: string;

  @ApiProperty({ type: () => DesignationMiniDto, nullable: true })
  @Expose()
  @Type(() => DesignationMiniDto)
  designation: DesignationMiniDto;
}
