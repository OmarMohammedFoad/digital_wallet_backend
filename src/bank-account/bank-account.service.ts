import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomInt } from 'node:crypto';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BankAccountService {
   constructor(private readonly prisma: PrismaService, private readonly configService: ConfigService) { }

   private generateRandomAccountNumber(): string {
      const digits = Array.from(
         { length: 22 },
         () => randomInt(0, 10),
      ).join('');

      return `SA${digits}`;
   }
   createBankAccount(userId: string, tx: Prisma.TransactionClient) {
      return tx.bankAccount.create({
         data: {
            userId,
            accountNumber: this.generateRandomAccountNumber(),
            bankCode: this.configService.get<string>('BANK_CODE', '001'),
         }
      })
   }
}
