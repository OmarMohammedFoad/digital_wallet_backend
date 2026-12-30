import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { BankAccountController } from './bank-account.controller';
import { BankAccountService } from './bank-account.service';

@Module({
   controllers: [BankAccountController],
   providers: [BankAccountService],
   imports: [PrismaModule],
   exports: [BankAccountService],
})
export class BankAccountModule { }
