// slack.service.ts
import { Injectable } from '@nestjs/common';
import { WebClient } from '@slack/web-api';
import { ConfigurationService } from 'src/config/configuration.service';

@Injectable()
export class SlackService {
  private slackClient: WebClient;

  constructor(private readonly cfg: ConfigurationService) {
    this.slackClient = new WebClient(this.cfg.slackToken); // or hardcode the token temporarily
  }

  async postMessage(channel: string, text: string): Promise<void> {
    try {
      await this.slackClient.chat.postMessage({
        channel,
        text,
        mrkdwn: true,
      });
      console.log('Message posted successfully');
    } catch (error) {
      console.error('Error posting message to Slack:', error);
      throw error;
    }
  }

  async postRichMessage(channel: string, message: any): Promise<void> {
    try {
      await this.slackClient.chat.postMessage({
        channel,
        ...message,
      });
      console.log('Rich message posted successfully');
    } catch (error) {
      console.error('Error posting rich message to Slack:', error);
      throw error;
    }
  }
}
