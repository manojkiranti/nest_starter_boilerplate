import { Injectable, OnModuleInit } from '@nestjs/common';
import { v1 as documentai } from '@google-cloud/documentai';
@Injectable()
export class GoogleService implements OnModuleInit {
  private documentAIClient: documentai.DocumentProcessorServiceClient;

  onModuleInit() {
    this.initializeDocumentAI();
  }

  private initializeDocumentAI() {
    this.documentAIClient = new documentai.DocumentProcessorServiceClient({
      credentials: {
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      },
      projectId: process.env.GOOGLE_PROJECT_ID,
      // apiEndpoint: 'eu-documentai.googleapis.com', // optional for EU processors
    });
  }

  async processDocumentAI(
    base64: string,
    mimeType = 'application/pdf',
  ): Promise<any> {
    try {
      console.log('Preparing Document AI request...');

      const processorPath = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/${process.env.GOOGLE_LOCATION}/processors/${process.env.DOCUMENT_AI_PROCESSOR_ID}`;

      const request = {
        name: processorPath,
        rawDocument: {
          content: base64,
          mimeType, // application/pdf, image/png, etc.
        },
      };
      console.log('Sending request to Document AI...');
      const [result] = await this.documentAIClient.processDocument(request);
      const { document } = result;
      console.log('Document AI returned successfully');
      return {
        document,
      };
    } catch (error) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      console.error('❌ Document AI Error:', error?.message || error);
      throw new Error('Failed to process document');
    }
  }

  async postGoogleAQIWithCoordinates(
    latitude: number,
    longitude: number,
  ): Promise<any> {
    const response = await fetch(
      `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${process.env.GOOGLE_API_KEY}`,
      {
        method: 'POST',
        body: JSON.stringify({
          universalAqi: false,
          location: {
            latitude: latitude,
            longitude: longitude,
          },
          extraComputations: [
            'HEALTH_RECOMMENDATIONS',
            'DOMINANT_POLLUTANT_CONCENTRATION',
            'POLLUTANT_CONCENTRATION',
            'LOCAL_AQI',
            'POLLUTANT_ADDITIONAL_INFO',
          ],
          languageCode: 'en',
        }),
      },
    );
    return response.json();
  }
}
