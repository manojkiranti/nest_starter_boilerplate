import { Module } from '@nestjs/common';
import { GoogleDriveService } from './services/google-drive.service';
import { GoogleModule } from 'src/infrastructure/google/google.module';
import { GoogleDriveController } from './controllers/google-drive.controller';
import { AzureModule } from 'src/infrastructure/azure/azure.module';
import { DocumentAiService } from 'src/infrastructure/google/document-ai/document-ai.service';

@Module({
  imports: [GoogleModule, AzureModule],
  controllers: [GoogleDriveController],
  providers: [GoogleDriveService, DocumentAiService],
})
export class GoogleDriveModule {}
