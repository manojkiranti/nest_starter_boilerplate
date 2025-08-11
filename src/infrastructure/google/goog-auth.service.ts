// google/google-auth.service.ts
import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

@Injectable()
export class GoogleAuthService {
  private authClient: JWT | null = null;
  private initialized = false;

  async getAuthClient(): Promise<JWT> {
    if (!this.initialized) {
      const auth = new google.auth.GoogleAuth({
        credentials: {
          client_email: process.env.GOOGLE_CLIENT_EMAIL,
          private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        },
        projectId: process.env.GOOGLE_PROJECT_ID,
        scopes: [
          'https://www.googleapis.com/auth/spreadsheets',
          'https://www.googleapis.com/auth/drive',
        ],
      });
      this.authClient = (await auth.getClient()) as JWT;
      this.initialized = true;
    }
    return this.authClient!;
  }
}
