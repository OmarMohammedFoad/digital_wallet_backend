import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { BankAccountModule } from './bank-account/bank-account.module';
import { BankAccountService } from './bank-account/bank-account.service';
import { PrismaModule } from './prisma/prisma.module';
import { WalletModule } from './wallet/wallet.module';
import { WalletService } from './wallet/wallet.service';

@Module({
   imports: [PrismaModule, WalletModule, BankAccountModule, AuthModule, ConfigModule.forRoot({
      isGlobal: true,
   }), WalletModule, BankAccountModule],
   controllers: [AppController],
   providers: [AppService, WalletService, BankAccountService],
})
export class AppModule { }
