import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { TransferOwnershipDto } from '../dto/transferownership.dto';

import { DriveService } from 'src/infrastructure/google/drive/drive.service';
import { DocumentAiService } from 'src/infrastructure/google/document-ai/document-ai.service';

@Injectable()
export class GoogleDriveService {
  private readonly logger = new Logger(GoogleDriveService.name);
  constructor(
    private readonly driveService: DriveService,
    private readonly documentAiService: DocumentAiService,
  ) {}

  async getFileListInFolder(folderId: string) {
    try {
      const files = await this.driveService.listFilesInFolder(folderId);
      if (!files || files.length === 0) {
        throw new NotFoundException(`No files found in folder ID: ${folderId}`);
      }
      return files;
    } catch (error) {
      throw new BadRequestException(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `Failed to list files in folder ID ${folderId}: ${error.message}`,
      );
    }
  }

  async extractDataFromFile(fileId: string) {
    try {
      const base64 = await this.driveService.downloadFileAsBase64(fileId);
      console.log('Base64 size (bytes):', Buffer.byteLength(base64, 'base64'));

      const mimeType = 'application/pdf';
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result = await this.documentAiService.processBankStatement(
        base64,
        mimeType,
      );

      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      return { document: { entities: result.entities, text: result.text } };
    } catch (error) {
      throw new BadRequestException(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `Failed to extract data from file ${fileId}: ${error.message}`,
      );
    }
  }



  async getFileMetadata(fileId: string) {
    try {
      const metadata = await this.driveService.getFileMetadata(fileId);
      if (!metadata) {
        throw new NotFoundException(`No metadata found for file ID: ${fileId}`);
      }
      return metadata;
    } catch (error) {
      throw new BadRequestException(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `Failed to fetch metadata for file ID ${fileId}: ${error.message}`,
      );
    }
  }

  async searchFolderByName(searchParam: string) {
    try {
      const folders = await this.driveService.searchFoldersByName(
        process.env.GOOGLE_DRIVE_FILE_INVITE as string,
        searchParam,
      );
      if (!folders || folders.length === 0) {
        throw new NotFoundException(
          `No folders found matching: "${searchParam}"`,
        );
      }
      return folders;
    } catch (error) {
      throw new InternalServerErrorException(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `Failed to search folders by name "${searchParam}": ${error.message}`,
      );
    }
  }

  async transferFileOwnership(
    transferOwnershipDto: TransferOwnershipDto,
  ): Promise<any> {
    try {
      const result = await this.driveService.createOwnershipTransferPermission(
        transferOwnershipDto.fileId,
        transferOwnershipDto.newOwnerEmail,
      );
      return {
        message: `Ownership transfer initiated to ${transferOwnershipDto.newOwnerEmail}`,
        fileId: transferOwnershipDto.fileId,
        permissionId: result?.data?.id || null,
      };
    } catch (error) {
      this.logger.error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `failed tranfer file ownership ${transferOwnershipDto.fileId} to ${transferOwnershipDto.newOwnerEmail} - ${error.message} `,
      );
      throw new InternalServerErrorException(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `Ownership transfer failed for fileId "${transferOwnershipDto.fileId}" to "${transferOwnershipDto.newOwnerEmail}": ${error.message}`,
      );
    }
  }
}
