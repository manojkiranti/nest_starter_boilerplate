import { Controller, Get, Post, Req, Body } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOperation } from '@nestjs/swagger';
import { ApiBody } from '@nestjs/swagger';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('webhook')
  @ApiOperation({ summary: 'Test webhook' })
  @ApiBody({ type: Object })
  getTestWebhook(@Body() body: any) {
    console.log('Body:', body);
    return {
      message: 'Test webhook received',
      body: body,
    };
  }
}
