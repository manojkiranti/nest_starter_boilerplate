import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GoogleSheetIdDto {
  @ApiProperty({
    description: 'The ID of the sheet',
    example: '1naj6B3y1rgVjgOG0dsehV5akM_SYsL0enHyD95znpYw',
  })
  @IsString()
  @IsNotEmpty()
  sheetId: string;
}
