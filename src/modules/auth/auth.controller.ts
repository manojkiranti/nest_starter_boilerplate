import {
  Controller,
  Post,
  UseGuards,
  Request,
  Body,
  Get,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { LocalAuthGuard } from './local-auth.guard';
import { AuthService } from './auth.service';
import { LoginRequestDto, LoginResponseDto } from './dto/login.dto';
import { Serialize } from 'src/common/interceptors/serialize.interceptor';
import { Throttle } from '@nestjs/throttler';
import { CreateUserDto } from './dto/create-user.dto';
import { GoogleVerifyDto } from './dto/google-verify.dto';

@ApiTags('Auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private authService: AuthService) {}

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiBody({ type: LoginRequestDto })
  @UseGuards(LocalAuthGuard)
  @Serialize(LoginResponseDto)
  @Post('login')
  login(@Request() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.authService.generateToken(req.user);
  }

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiBody({ type: CreateUserDto })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.authService.register(createUserDto);
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Get('verify-email')
  async verifyEmail(@Query('token') token: string) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.authService.verifyEmail(token);
  }

  @Get('google-auth-link')
  getGoogleAuthLink() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return this.authService.getGoogleAuthLink();
  }

  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('google-verify')
  @ApiBody({ type: GoogleVerifyDto })
  @Serialize(LoginResponseDto)
  async googleVerifyCode(@Body() googleVerifyDto: GoogleVerifyDto) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return await this.authService.verifyTokenAndRegisterOrLogin(
      googleVerifyDto.code,
    );
  }
}
