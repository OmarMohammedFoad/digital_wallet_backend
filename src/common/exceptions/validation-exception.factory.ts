import { BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { ValidationErrorCode } from '../enums/validation-error-code.enum';

export function validationExceptionFactory(
   errors: ValidationError[],
) {
   const priority = [
      'isNotEmpty',
      'isString',
      'minLength',
      'maxLength',
      'isEmail',
   ];

   const formattedErrors = errors.flatMap((error) => {
      const constraints = error.constraints ?? {};

      const key =
         priority.find((rule) => rule in constraints) ??
         Object.keys(constraints)[0];

      if (!key) return [];

      return [{
         field: error.property,
         code:
            error.contexts?.[key]?.code ??
            ValidationErrorCode.VALIDATION_ERROR,
         message: constraints[key],
      }];
   });

   return new BadRequestException({
      statusCode: 400,
      message: 'Validation failed',
      errors: formattedErrors,
   });
}
