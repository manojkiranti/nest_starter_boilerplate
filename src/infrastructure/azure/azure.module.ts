import { Module } from '@nestjs/common';
import { AzureStorageService } from './azure-storage.service';
import { ConfigurationModule } from 'src/config/config.module';

@Module({
  imports: [ConfigurationModule, ConfigurationModule],
  providers: [
    AzureStorageService,
  ],
  exports: [AzureStorageService], 
})
export class AzureModule {}
