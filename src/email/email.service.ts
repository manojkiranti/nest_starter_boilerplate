// src/email/email.service.ts
import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigurationService } from 'src/config/configuration.service';
@Injectable()
export class EmailService {
  constructor(
    private readonly mailerService: MailerService,
    private readonly cfg: ConfigurationService,
  ) {}

  async sendRegistrationEmail(
    to: string,
    confirmationUrl: string,
  ): Promise<void> {
     await this.mailerService.sendMail({
        to,
        subject: 'Email Confirmation',
        template: './signup', // corresponds to signup.hbs in your mailer/templates folder
        context: {
          name: to,
          confirmationUrl,
        },
      });
  }

  async sendPreliminaryAssessment(
    to: string,
    name: string,
    pdfBuffer: Buffer,
  ): Promise<void> {
     await this.mailerService.sendMail({
        to,
        subject: 'Your Preliminary Assessment',
        template: './preliminary-assessment', // corresponds to signup.hbs in your mailer/templates folder
        context: {
          name,
        },
        attachments: [
          {
            filename: 'preliminary-assessment.pdf',
            content: pdfBuffer,
            contentType: 'application/pdf',
          },
        ],
      });
  }
}
