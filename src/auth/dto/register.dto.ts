import { Transform } from 'class-transformer';
import { IsEmail, IsString, Length, MinLength } from 'class-validator';
import { ValidationErrorCode } from '../../common/enums/validation-error-code.enum';
export class RegisterDto {
   @Transform(({ value }) =>
      typeof value === 'string' ? value.trim() : value,
   )
   @IsString({
      message: 'Name must be a string',
      context: {
         code: ValidationErrorCode.INVALID_TYPE
      }
   })
   @Length(3, 150)
   name!: string;

   @Transform(({ value }) =>
      typeof value === 'string' ? value.trim().toLowerCase() : value,
   )
   @IsEmail()
   email!: string;

   @IsString()
   @MinLength(12)
   password!: string;
}
