import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { WalletModule } from '../wallet/wallet.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { BankAccountModule } from '../bank-account/bank-account.module';

@Module({
   controllers: [AuthController],
   providers: [AuthService],
   imports: [PrismaModule, WalletModule, BankAccountModule]
})
export class AuthModule { }
