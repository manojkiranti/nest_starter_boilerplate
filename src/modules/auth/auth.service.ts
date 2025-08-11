import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
  NotFoundException,
  Logger,
  ConflictException,
  InternalServerErrorException,
  ForbiddenException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuidv4 } from 'uuid';
import { UsersService } from '../users/services/users.service';
import { UserEntity } from '../users/entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
// import { InjectQueue } from '@nestjs/bullmq';
// import { Queue } from 'bullmq';
import { ConfigurationService } from 'src/config/configuration.service';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

import { GoogleTokenResponse, GoogleUserInfo } from './interfaces';
import { DataSource } from 'typeorm';
import { OauthProvider } from 'src/common/enums/status.enum';
import { EmailService } from 'src/email/email.service';
@Injectable()
export class AuthService {
  constructor(
    private readonly httpService: HttpService,
    private readonly dataSource: DataSource,
    private userService: UsersService,
    private jwtService: JwtService,
    private readonly cfg: ConfigurationService,
    private readonly emailService: EmailService,
    // @InjectQueue('email') private readonly emailQueue: Queue,
  ) {}
  private readonly logger = new Logger(AuthService.name);
  async validateUserCredentials(
    email: string,
    password: string,
  ): Promise<UserEntity | undefined> {
    const user = await this.userService.getUserByEmail(email);
    if (!user) throw new BadRequestException();
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) throw new UnauthorizedException();
    return user;
  }

  async generateToken(reqUser: UserEntity) {
    const user = await this.userService.findOneWithRelation(reqUser.id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isEmailVerified) {
      throw new ForbiddenException('Please verify your email first');
    }

    if (!user.isActive) {
      throw new ForbiddenException('User is not active');
    }

    const payload = {
      username: user.email,
      sub: user.id,
      roles: user.roles.map((role) => role.name),
    };

    this.logger.log('login payload', payload.username);
    const access_token = this.jwtService.sign(payload);
    user['accessToken'] = access_token;
    user['tokenType'] = 'Bearer';
    user['userId'] = user.id;
    return user;
  }

  async register(createUserDto: CreateUserDto): Promise<any> {
    const { email, password } = createUserDto;

    // check if user comes within our domain
    const allowedDomains = this.cfg.allowedEmailDomains;
    const emailDomain = email.split('@')[1];
    if (!allowedDomains.includes(emailDomain)) {
      throw new BadRequestException(
        `Email domain is not allowed. Only ${allowedDomains.toString()} are allowed`,
      );
    }

    // check if user already exists
    const existingUser = await this.userService.getUserByEmail(
      createUserDto.email,
    );
    if (existingUser) {
      this.logger.warn(
        `User registration attempted with existing email: ${email}`,
      );
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userService.createUser({
      email,
      password: hashedPassword,
    });

    const defaultRole = await this.userService.getDefaultRole();
    if (defaultRole) {
      user.roles = [defaultRole];
    }
    user.verificationToken = uuidv4();
    user.isEmailVerified = false;
    await this.userService.save(user);

    const domainHost = this.cfg.domainHost;
    const verifyUrl = `${domainHost}/auth/verify-email?token=${user.verificationToken}`;

    this.emailService.sendRegistrationEmail(
     user.email,
      verifyUrl,
    );
    return {
      message:
        'Registration successful. Please check your email for confirmation.',
    };
  }

  async verifyEmail(token: string): Promise<any> {
    try {
      const user = await this.userService.verifyEmailToken(token);
      return { message: `Email verified successfully for ${user.email}` };
    } catch (err) {
      this.logger.error('Error verifying email', err);
      throw new InternalServerErrorException('Failed to verify email');
    }
  }

  getGoogleAuthLink(): string {
    const clientId = this.cfg.googleClientId;
    const redirectUri = this.cfg.redirectUri;
    const scope = encodeURIComponent('openid profile email');
    const responseType = 'code';

    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${redirectUri}&` +
      `scope=${scope}&` +
      `response_type=${responseType}`;
    return authUrl;
  }

  async verifyTokenAndRegisterOrLogin(code: string): Promise<any> {
    const tokenResponse = await this.fetchGoogleToken(code);
    const { access_token } = tokenResponse;
    const userinfo = await this.fetchGoogleUserInfo(access_token);

    // check if user comes within our domain
    const allowedDomains = this.cfg.allowedEmailDomains;
    const emailDomain = userinfo.email.split('@')[1];
    if (!allowedDomains.includes(emailDomain)) {
      throw new BadRequestException(
        `Email domain is not allowed. Only ${allowedDomains.toString()} are allowed`,
      );
    }

    const user = await this.dataSource.transaction(async (manager) => {
      let existingUser = await this.userService.getUserByEmail(
        userinfo.email,
        manager,
      );

      if (!existingUser) {
        existingUser = await this.userService.createAndSaveUser(
          {
            email: userinfo.email,
            name: userinfo.name,
            isEmailVerified: true,
            isActive: true,
          },
          manager,
        );
      } else {
        if (!existingUser.isActive) {
          throw new ForbiddenException('User is not active');
        }
        existingUser.isEmailVerified = true;
        existingUser = await this.userService.save(existingUser, manager);
      }

      let oauth = existingUser.oauthProviders?.find(
        (p) => p.provider === 'google' && p.providerId === userinfo.id,
      );

      if (!oauth) {
        oauth = await this.userService.createAndSaveUserOauth(
          {
            user: existingUser,
            provider: OauthProvider.GOOGLE,
            profilePicture: userinfo.picture,
            providerId: userinfo.id,
          },
          manager,
        );
      } else {
        oauth.profilePicture = userinfo.picture;
        await this.userService.saveUserOauth(oauth, manager);
      }
      return existingUser;
    });
    return this.generateToken(user);
  }

  private async fetchGoogleToken(code: string): Promise<GoogleTokenResponse> {
    try {
      const tokenEndpoint = 'https://oauth2.googleapis.com/token';
      const tokenRequest$ = this.httpService.post(tokenEndpoint, {
        code,
        client_id: this.cfg.googleClientId,
        client_secret: this.cfg.googleClientSecret,
        redirect_uri: this.cfg.redirectUri,
        grant_type: 'authorization_code',
      });

      const response = await lastValueFrom(tokenRequest$);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return response.data;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      throw new HttpException(
        'Failed to fetch Google tokens',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  private async fetchGoogleUserInfo(
    accessToken: string,
  ): Promise<GoogleUserInfo> {
    try {
      const userInfoEndpoint = 'https://www.googleapis.com/oauth2/v1/userinfo';
      const userInfoRequest$ = this.httpService.get(
        `${userInfoEndpoint}?access_token=${accessToken}`,
      );
      const response = await lastValueFrom(userInfoRequest$);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return response.data;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      throw new HttpException(
        'Failed to fetch Google user info',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
