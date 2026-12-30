import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { WalletService } from './wallet.service';

@Module({
   providers: [WalletService],
   controllers: [],
   exports: [WalletService],
   imports: [PrismaModule],
})
export class WalletModule { }
