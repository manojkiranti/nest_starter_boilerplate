import { AbstractEntity } from 'src/common/entities/abstract.entity';
import { IsEmail, IsNotEmpty, IsPhoneNumber } from 'class-validator';
import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { RolesEntity } from './roles.entity';
import { DesignationEntity } from './designation.entity';
import { UserOAuth } from './user-oauth.entity';
import { UserProfileEntity } from './user-profile.entity';

@Entity({ name: 'users' })
export class UserEntity extends AbstractEntity {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ nullable: true })
  name: string;

  @IsEmail()
  @Column({ unique: true })
  email: string;

  @IsPhoneNumber()
  @Column({ unique: true, nullable: true })
  phone: string;

  @IsNotEmpty()
  @Column({ nullable: true })
  password: string;

  @Column({ name: 'is_superuser', default: false })
  isSuperuser: boolean;

  @Column({ name: 'verification_token', type: 'varchar', nullable: true })
  verificationToken: string | null;

  @Column({ name: 'is_email_verified', default: false })
  isEmailVerified: boolean;

  @Column({ name: 'is_active', default: false })
  isActive: boolean;

  @Column({ name: 'is_2fa_enabled', default: false })
  is2FAEnabled: boolean;

  @Column({ name: 'two_factor_secret', type: 'varchar', nullable: true })
  twoFactorSecret: string | null;

  @Column({ name: 'temp_token', type: 'varchar', nullable: true })
  tempToken: string | null;

  @OneToMany(() => UserOAuth, (oauth) => oauth.user, {
    cascade: true,
    eager: true,
  })
  oauthProviders: UserOAuth[];

  @ManyToMany(() => RolesEntity, {
    eager: true,
    cascade: true,
    onDelete: 'CASCADE',
  })
  @JoinTable({
    name: 'user_roles',
    joinColumns: [{ name: 'user_id' }],
    inverseJoinColumns: [{ name: 'role_id' }],
  })
  roles: RolesEntity[];

  @ManyToOne(() => DesignationEntity)
  @JoinColumn({ name: 'designation_id' })
  designation: DesignationEntity;

  @OneToOne(() => UserProfileEntity, (profile) => profile.user, {
    cascade: true,
    eager: true,
  })
  profile: UserProfileEntity;

  @BeforeInsert()
  @BeforeUpdate()
  normalizeEmail() {
    if (this.email) {
      this.email = this.email.toLowerCase();
    }
  }
}
