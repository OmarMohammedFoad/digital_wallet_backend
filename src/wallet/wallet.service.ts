import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WalletService {
   constructor(private readonly prisma: PrismaService) { }

   async createWallet(userId: string, tx?: Prisma.TransactionClient) {
      const prismaClient = tx ?? this.prisma;
      return prismaClient.wallet.create({
         data: {
            userId,
         },
      });
   }


}
