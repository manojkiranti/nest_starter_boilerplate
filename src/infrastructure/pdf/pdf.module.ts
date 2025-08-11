import { Module } from '@nestjs/common';
import { PdfService } from './pdf.service';
import { PDFController } from './pdf.controller';
import { ConfigurationModule } from 'src/config/config.module';

@Module({
  imports: [ConfigurationModule],
  controllers: [PDFController],
  providers: [PdfService],
  exports: [PdfService],
})
export class PdfModule {}
