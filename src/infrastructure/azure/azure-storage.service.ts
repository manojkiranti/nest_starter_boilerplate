import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  BlobServiceClient,
  ContainerClient,
  StorageSharedKeyCredential,
} from '@azure/storage-blob';
import { ConfigurationService } from 'src/config/configuration.service';

@Injectable()
export class AzureStorageService {
  private blobServiceClient: BlobServiceClient;
  private containerClient;
  constructor(private readonly cfg: ConfigurationService) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const credentials = new StorageSharedKeyCredential(
      this.cfg.azureStorageAccountName,
      this.cfg.azureStorageAccountKey,
    );

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    this.blobServiceClient = new BlobServiceClient(
      `https://${this.cfg.azureStorageAccountName}.blob.core.windows.net`,
      credentials,
    );

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    this.containerClient = this.blobServiceClient.getContainerClient(
      this.cfg.azureStorageContainerName,
    );
  }

  private getContainerClient(containerName: string): ContainerClient {
    return this.blobServiceClient.getContainerClient(containerName);
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    const blobName = `${Date.now()}-${file.originalname}`;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const uploadBlobResponse = await blockBlobClient.uploadData(file.buffer, {
      blobHTTPHeaders: { blobContentType: file.mimetype },
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    if (uploadBlobResponse.errorCode) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      throw new HttpException(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `Upload failed: ${uploadBlobResponse.errorCode}`,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        HttpStatus.BAD_REQUEST,
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access
    return blockBlobClient.url;
  }

  async getFile(blobName: string): Promise<Buffer> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const blobClient = this.containerClient.getBlobClient(blobName);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
    const downloadBlockBlobResponse = await blobClient.download();
    const chunks: Uint8Array[] = [];
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    for await (const chunk of downloadBlockBlobResponse.readableStreamBody) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  }
}
