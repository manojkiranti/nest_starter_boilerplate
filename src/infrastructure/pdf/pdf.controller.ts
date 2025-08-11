import { Body, Controller, Post, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiHeader, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Response } from 'express';
import { StaticTokenGuard } from 'src/modules/auth/static-token.guard';
import { PdfService } from './pdf.service';

@Controller({ path: 'pdf', version: '1' })
@UseGuards(StaticTokenGuard)
export class PDFController {
  constructor(private readonly pdfService: PdfService) {}
  async generateBrokerNotePdf(
    @Body() generateNoteDto: any,
    @Res() res: Response,
  ): Promise<any> {
    const pdfBuffer = await this.pdfService.generateBrokerNote(generateNoteDto);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="broker-note.pdf"',
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  }

}
