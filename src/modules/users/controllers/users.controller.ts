import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { UsersService } from '../services/users.service';
import { UserEntity } from '../entities/user.entity';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { Serialize } from 'src/common/interceptors/serialize.interceptor';
import { UserDto } from '../dto/user.dto';
import { Roles } from '../../auth/roles.decorators';
import { RolesGuard } from '../../auth/roles.guard';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateFeedbackDto } from '../dto/feedback.dto';
import { FeedbackService } from '../services/feedback.service';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';
import { UserMiniDto } from '../dto/user-mini.dto';

@ApiBearerAuth('JWT-auth')
@Controller({ path: 'users', version: '1' })
@UseGuards(JwtAuthGuard)
export class UsersController {
  azureStorage: any;
  constructor(
    private readonly usersService: UsersService,
    private readonly feedbackService: FeedbackService,
  ) {}

  @Serialize(UserDto)
  @Get()
  // @Roles('admin')
  // @UseGuards(RolesGuard)
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(6000)
  async getAllUsers(): Promise<UserEntity[]> {
    return await this.usersService.findAll();
  }

  @Serialize(UserDto)
  @Roles('admin')
  @UseGuards(RolesGuard)
  @Get(':id')
  async getUser(@Param('id') id: number): Promise<UserEntity | null> {
    return await this.usersService.findOneWithProfile(id);
  }

  @Post('feedback')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Submit feedback with optional file upload',
    type: CreateFeedbackDto,
  })
  @UseInterceptors(FileInterceptor('file'))
  async createFeedback(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: CreateFeedbackDto,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const userId = req.user?.id;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const userEmail = req.user?.username;
    return this.feedbackService.createFeedback(dto, file, userId, userEmail);
  }

  @ApiBody({
    description: 'User profile update',
    type: UpdateUserProfileDto,
  })
  @Serialize(UserMiniDto)
  @Put('me/profile')
  async updateProfie(
    @Req() req: any,
    @Body() dto: UpdateUserProfileDto,
  ): Promise<any> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return this.usersService.updateProfile(req.user.id, dto);
  }
}
