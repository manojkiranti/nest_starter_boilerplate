import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { UsersService } from './services/users.service';
import { UsersController } from './controllers/users.controller';
import { SuperUserCommand } from './superuser.command';
import { AdminService } from './services/admin.service';
import { RolesEntity } from './entities/roles.entity';
import { UserOAuth } from './entities/user-oauth.entity';
import { UploadModule } from '../upload/upload.module';
import { Feedback } from './entities/feedback.entity';
import { FeedbackService } from './services/feedback.service';
import { SlackModule } from 'src/infrastructure/slack/slack.module';
import { ConfigurationModule } from 'src/config/config.module';
import { DesignationEntity } from './entities/designation.entity';

@Module({
  imports: [
    ConfigurationModule,
    UploadModule,
    SlackModule,
    TypeOrmModule.forFeature([
      UserEntity,
      DesignationEntity,
      RolesEntity,
      UserOAuth,
      Feedback,
    ]),
  ],
  providers: [UsersService, AdminService, SuperUserCommand, FeedbackService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
