import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GoogleDriveService } from '../services/google-drive.service';
import { JwtAuthGuard } from 'src/modules/auth/jwt-auth.guard';
import { ApiBearerAuth, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';
import { TransferOwnershipDto } from '../dto/transferownership.dto';

@ApiBearerAuth('JWT-auth')
@Controller({ path: 'google-drive', version: '1' })
@UseGuards(JwtAuthGuard)
export class GoogleDriveController {
  constructor(private readonly googleDriveService: GoogleDriveService) {}

  @Get('drive/files/:folderId')
  @ApiParam({ name: 'folderId', description: 'ID of the Google Drive folder' })
  async listFiles(@Param('folderId') folderId: string) {
    return await this.googleDriveService.getFileListInFolder(folderId);
  }
  @Get('drive/file/:fileId')
  @ApiParam({ name: 'fileId', description: 'ID of the Google Drive file' })
  async getFile(@Param('fileId') fileId: string) {
    return await this.googleDriveService.getFileMetadata(fileId);
  }

  @Get('drive/file/data/:fileId')
  @ApiParam({ name: 'fileId', description: 'ID of the Google Drive file' })
  async getFileData(@Param('fileId') fileId: string): Promise<any> {
    return await this.googleDriveService.extractDataFromFile(fileId);
  }


  @Get('drive/search-folders')
  @ApiQuery({
    name: 'name',
    required: true,
    description: 'Name of the folder to search for',
  })
  async searchFolders(@Query('name') name: string) {
    if (!name) {
      throw new Error('Missing required query params: parentId and name');
    }

    // eslint-disable-next-line prettier/prettier
    return await this.googleDriveService.searchFolderByName(name);
  }

  @Post('drive/ownership-transfer')
  @ApiBody({
    description: 'new owner email and file id',
    type: TransferOwnershipDto,
  })
  async transferFileOwnership(@Body() dto: TransferOwnershipDto): Promise<any> {
    return await this.googleDriveService.transferFileOwnership(dto);
  }
}
