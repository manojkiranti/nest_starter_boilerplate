import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AzureStorageService } from 'src/infrastructure/azure/azure-storage.service';
import { Upload } from './entities/upload.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UploadService {
  constructor(
    private readonly azureService: AzureStorageService,
    @InjectRepository(Upload)
    private readonly uploadRepo: Repository<Upload>,
  ) {}

  async upload(
    file: Express.Multer.File,
    uploadedBy?: string,
    sourceModule?: string,
  ): Promise<Upload> {
    const url = await this.azureService.uploadFile(file);

    const upload = this.uploadRepo.create({
      originalName: file.originalname,
      url,
      uploadedBy,
      sourceModule,
    });

    return this.uploadRepo.save(upload);
  }
}
