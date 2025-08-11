import { Injectable, OnModuleInit } from '@nestjs/common';
import { google, drive_v3 } from 'googleapis';
import * as stream from 'stream';
import { GoogleAuthService } from '../goog-auth.service';

@Injectable()
export class DriveService implements OnModuleInit {
  private drive: drive_v3.Drive;

  constructor(private readonly googleAuthService: GoogleAuthService) {}

  async onModuleInit() {
    const authClient = await this.googleAuthService.getAuthClient();
    this.drive = google.drive({ version: 'v3', auth: authClient });
  }

  async uploadPdfToDrive(
    fileBuffer: Buffer,
    filename: string,
    parentFolderId: string,
  ): Promise<drive_v3.Schema$File> {
    const bufferStream = new stream.PassThrough();
    bufferStream.end(fileBuffer);

    const response = await this.drive.files.create({
      requestBody: {
        name: filename,
        mimeType: 'application/pdf',
        parents: [parentFolderId],
      },
      media: {
        mimeType: 'application/pdf',
        body: bufferStream,
      },
      fields: 'id, name, webViewLink',
    });

    return response.data;
  }

  async findFolderIdByName(
    partialName: string,
    parentId: string,
  ): Promise<string | null> {
    const response = await this.drive.files.list({
      q: `'${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and name contains '${partialName}' and trashed = false`,
      fields: 'files(id, name)',
    });

    const folder = response.data.files?.[0];
    return folder?.id || null;
  }

  async listFilesInFolder(folderId: string): Promise<drive_v3.Schema$File[]> {
    const res = await this.drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields:
        'files(id, name, mimeType, webViewLink, webContentLink, owners(displayName, emailAddress), modifiedTime, createdTime)',
    });
    return res.data.files || [];
  }

  async searchFoldersByName(
    parentFolderId: string,
    search: string,
  ): Promise<drive_v3.Schema$File[]> {
    const res = await this.drive.files.list({
      q: `'${parentFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and name contains '${search}' and trashed = false`,
      fields:
        'files(id, name, mimeType, webViewLink, webContentLink, owners(displayName, emailAddress), modifiedTime, createdTime)',
    });
    return res.data.files || [];
  }

  async getFileMetadata(fileId: string): Promise<drive_v3.Schema$File> {
    const res = await this.drive.files.get({
      fileId,
      fields: 'id, name, mimeType, webViewLink, webContentLink',
    });
    return res.data;
  }

  async downloadFileAsBase64(fileId: string): Promise<string> {
    const res = await this.drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' },
    );

    const chunks: Uint8Array[] = [];
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
    const stream = res.data as stream.Readable;

    return new Promise((resolve, reject) => {
      stream.on('data', (chunk) => chunks.push(chunk));
      stream.on('end', () => {
        const buffer = Buffer.concat(chunks);
        const base64 = buffer.toString('base64');
        resolve(base64);
      });
      stream.on('error', reject);
    });
  }

  async createOwnershipTransferPermission(
    fileId: string,
    newOwnerEmail: string,
  ) {
    try {
      return await this.drive.permissions.create({
        fileId,
        transferOwnership: true,
        requestBody: {
          type: 'user',
          role: 'owner',
          emailAddress: newOwnerEmail,
        },
      });
    } catch (error) {
      console.log(error);
    }
  }
}
