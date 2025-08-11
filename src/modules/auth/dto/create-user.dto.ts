import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsStrongPassword,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'MatchPasswords', async: false })
class MatchPasswordsConstraint implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const obj = args.object as any;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return confirmPassword === obj.password;
  }

  defaultMessage() {
    return 'Password and confirmPassword do not match';
  }
}

export class CreateUserDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsStrongPassword(
    {
      minLength: 8, // Minimum length
      minLowercase: 1, // At least 1 lowercase letter
      minUppercase: 1, // At least 1 uppercase letter
      minNumbers: 1, // At least 1 number
      minSymbols: 1, // At least 1 special character
    },
    {
      message:
        'Password must be at least 8 characters long and contain at least one uppercase letter, one number, and one special character',
    },
  )
  password: string;

  @ApiProperty()
  @IsNotEmpty()
  @Validate(MatchPasswordsConstraint)
  confirmPassword: string;
}
