// src/guards/static-token.guard.ts

import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { ConfigurationService } from 'src/config/configuration.service';

@Injectable()
export class StaticTokenGuard implements CanActivate {
  constructor(private readonly config: ConfigurationService) {}
  private static readonly VALID_TOKEN = 'your-static-api-token-here'; // Replace with env var in real app

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const token =
      request.headers['x-api-key'] || request.headers['authorization'];

    const validToken = this.config.staticApiToken;
    if (!token || token !== validToken) {
      throw new UnauthorizedException('Invalid or missing API token');
    }

    return true;
  }
}
