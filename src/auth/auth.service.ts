import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { BankAccountService } from '../bank-account/bank-account.service';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { RegisterDto } from './dto/register.dto';
@Injectable()
export class AuthService {
   constructor(private readonly prisma: PrismaService, private readonly walletService: WalletService, private readonly bankAccountService: BankAccountService) { }

   async registerUser({ name, email, password }: RegisterDto) {
      const passwordHash = await bcrypt.hash(password, 10);

      try {
         return await this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
               data: {
                  name,
                  email,
                  passwordHash: passwordHash,
               },
               select: {
                  id: true,
                  name: true,
                  email: true,
               },
            });

            await this.walletService.createWallet(user.id, tx);

            await this.bankAccountService.createBankAccount(user.id, tx);
            return user;
         });


      } catch (error) {
         if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
         ) {
            const meta = error.meta as
               | {
                  target?: string[] | string;
                  driverAdapterError?: {
                     cause?: { constraint?: { fields?: string[]; index?: string } };
                  };
               }
               | undefined;
            const constraint = meta?.driverAdapterError?.cause?.constraint;
            const target = meta?.target ?? constraint?.fields;
            if (
               constraint?.index === 'users_email_key' ||
               target === 'users_email_key' ||
               target === 'email' ||
               (Array.isArray(target) && target.length === 1 && target[0] === 'email')
            ) {
               throw new ConflictException('Email already registered');
            }


         }
         throw error;
      }
   }
}
