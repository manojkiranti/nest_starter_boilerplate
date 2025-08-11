import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { RolesEntity } from '../entities/roles.entity';
import { UserOAuth } from '../entities/user-oauth.entity';
import { DesignationEntity } from '../entities/designation.entity';
import { UpdateUserProfileDto } from '../dto/update-user-profile.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
    @InjectRepository(UserEntity)
    private usersRepository: Repository<UserEntity>,
    @InjectRepository(RolesEntity)
    private rolesRepository: Repository<RolesEntity>,
    @InjectRepository(UserOAuth)
    private userOAuthRepository: Repository<UserOAuth>,
    @InjectRepository(DesignationEntity)
    private designationRepo: Repository<DesignationEntity>,
  ) {}

  async findAll(): Promise<UserEntity[]> {
    return await this.usersRepository.find();
  }

  async findOne(id: number): Promise<UserEntity | null> {
    return await this.usersRepository.findOneBy({ id });
  }

  async findOneWithRelation(id: number): Promise<UserEntity | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['designation', 'roles'],
    });
  }

  async findOneWithProfile(id: number): Promise<UserEntity | null> {
    return await this.usersRepository.findOne({
      where: { id },
      relations: ['profile'],
    });
  }
  async getUserByEmail(
    email: string,
    manager?: EntityManager,
  ): Promise<UserEntity | null> {
    const repo = manager
      ? manager.getRepository(UserEntity)
      : this.usersRepository;
    return await repo.findOne({ where: { email } });
  }

  async getUserByEmailWithRelation(
    email: string,
    manager?: EntityManager,
  ): Promise<UserEntity | null> {
    const repo = manager
      ? manager.getRepository(UserEntity)
      : this.usersRepository;
    return await repo.findOne({
      where: { email },
      relations: ['designation', 'roles'],
    });
  }

  async createAndSaveUser(
    userData: Partial<UserEntity>,
    manager?: EntityManager,
  ): Promise<UserEntity> {
    const repo = manager
      ? manager.getRepository(UserEntity)
      : this.usersRepository;
    const user = repo.create(userData);
    return await repo.save(user);
  }

  createUser(userData: Partial<UserEntity>): UserEntity {
    const user = this.usersRepository.create(userData);
    return user;
  }

  async save(user: UserEntity, manager?: EntityManager): Promise<UserEntity> {
    const repo = manager
      ? manager.getRepository(UserEntity)
      : this.usersRepository;
    return await repo.save(user);
  }

  async getDefaultRole(): Promise<RolesEntity | null> {
    return await this.rolesRepository.findOne({
      where: { name: 'user' },
    });
  }

  async verifyEmailToken(token: string): Promise<UserEntity> {
    const user = await this.usersRepository.findOne({
      where: { verificationToken: token },
    });
    if (!user) {
      throw new NotFoundException('Invalid token');
    }

    user.isEmailVerified = true;

    user.verificationToken = null;
    user.isActive = true;
    await this.usersRepository.save(user);
    return user;
  }

  async createAndSaveUserOauth(
    userOauthData: Partial<UserOAuth>,
    manager?: EntityManager,
  ): Promise<UserOAuth> {
    const repo = manager
      ? manager.getRepository(UserOAuth)
      : this.userOAuthRepository;
    const userOauth = repo.create(userOauthData);
    return await repo.save(userOauth);
  }

  async saveUserOauth(
    userOauth: UserOAuth,
    manager?: EntityManager,
  ): Promise<UserOAuth> {
    const repo = manager
      ? manager.getRepository(UserOAuth)
      : this.userOAuthRepository;
    return await repo.save(userOauth);
  }

  async getDesignations(): Promise<DesignationEntity[]> {
    return await this.designationRepo.find();
  }

  async updateProfile(userId: number, dto: UpdateUserProfileDto): Promise<any> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['designation'],
    });
    if (!user) throw new NotFoundException('User not found');
    if (dto.name) user.name = dto.name;
    if (dto.phone && dto.phone !== user.phone) {
      const existingUser = await this.usersRepository.findOne({
        where: { phone: dto.phone },
      });

      if (existingUser && existingUser.id !== userId) {
        throw new BadRequestException('Phone number already in use');
      }

      user.phone = dto.phone;
    }
    if (dto.designationId) {
      const designation = await this.designationRepo.findOne({
        where: { id: dto.designationId },
      });
      if (!designation) throw new NotFoundException('Designation not found');
      user.designation = designation;
    }
    try {
      return this.usersRepository.save(user);
    } catch (error) {
      this.logger.error(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
        `User update failed ${userId} : message ${error?.message}`,
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      throw new Error(error.message);
    }
  }
}
