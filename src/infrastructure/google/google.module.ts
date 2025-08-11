import { Module } from '@nestjs/common';
import { GoogleService } from './google.service';
import { DocumentAiModule } from './document-ai/document-ai.module';
import { GoogleAuthService } from './goog-auth.service';

import { DriveService } from './drive/drive.service';

@Module({
  imports: [DocumentAiModule],
  providers: [GoogleAuthService,  DriveService, GoogleService],
  exports: [GoogleService,  DriveService],
})
export class GoogleModule {}
