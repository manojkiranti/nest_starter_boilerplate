import { Injectable } from '@nestjs/common';
import { v1 as documentai } from '@google-cloud/documentai';

@Injectable()
export class DocumentAiService {
  private readonly client: documentai.DocumentProcessorServiceClient;

  constructor() {
    this.client = new documentai.DocumentProcessorServiceClient({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      },
      projectId: process.env.GOOGLE_PROJECT_ID,
      // apiEndpoint: 'eu-documentai.googleapis.com', // if using EU location
    });
  }

  async processDocument(
    base64: string,
    mimeType = 'application/pdf',
    processorId = process.env.DOCUMENT_AI_PROCESSOR_ID,
    location = process.env.GOOGLE_LOCATION || 'us',
  ): Promise<any> {
    const processorPath = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${location}/processors/${processorId}`;

    const request = {
      name: processorPath,
      rawDocument: {
        content: base64,
        mimeType,
      },
    };

    try {
      const [result] = await this.client.processDocument(request);
      return result.document;
    } catch (error) {
      console.error('❌ Document AI Error:', error?.message || error);
      throw new Error('Failed to process document with Document AI');
    }
  }
  /**
   * TODO: Need to params to env
   */
  async processPassport(
    base64: string,
    mimeType = 'application/pdf',
    processorId = process.env.DOCUMENT_AI_PROCESSOR_ID,
    location = process.env.GOOGLE_LOCATION || 'us',
  ): Promise<any> {
    const processorPath = `projects/210132910877/locations/us/processors/ad3741a90fbc3ba2`;

    const request = {
      name: processorPath,
      rawDocument: {
        content: base64,
        mimeType,
      },
    };

    try {
      const [result] = await this.client.processDocument(request);
      return result.document;
    } catch (error) {
      console.error('❌ Document AI Error:', error?.message || error);
      throw new Error('Failed to process document with Document AI');
    }
  }

  /**
   * TODO: Need to params to env
   */
  async processBankStatement(
    base64: string,
    mimeType = 'application/pdf',
    processorId = process.env.DOCUMENT_AI_PROCESSOR_ID,
    location = process.env.GOOGLE_LOCATION || 'us',
  ): Promise<any> {
    const processorPath = `projects/210132910877/locations/us/processors/9d0291185ec7c858`;

    const request = {
      name: processorPath,
      rawDocument: {
        content: base64,
        mimeType,
      },
    };

    try {
      const [result] = await this.client.processDocument(request);
      return result.document;
    } catch (error) {
      console.error('❌ Document AI Error:', error?.message || error);
      throw new Error('Failed to process document with Document AI');
    }
  }
}
