import {
  BadRequestException,
  ConflictException,
  ValidationPipe,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { BankAccountService } from '../bank-account/bank-account.service';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';

jest.mock('../bank-account/bank-account.service', () => ({
  BankAccountService: class {},
}));
jest.mock('bcrypt', () => ({ hash: jest.fn().mockResolvedValue('hashed') }), {
  virtual: true,
});

const dto = {
  name: 'Amy',
  email: ' AMY@example.com ',
  password: 'abcdefghijkl',
};

const pipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
});
const validate = (data: object) =>
  pipe.transform(data, { type: 'body', metatype: RegisterDto });

describe('RegisterDto', () => {
  it('normalizes email before validation', async () => {
    await expect(validate(dto)).resolves.toMatchObject({
      email: 'amy@example.com',
    });
  });

  it.each([
    { name: 'ab' },
    { name: 'a'.repeat(151) },
    { email: 'invalid' },
    { password: '12345678901' },
    { role: 'admin' },
    { name: undefined },
    { email: undefined },
    { password: undefined },
  ])('rejects %j', async (changes) => {
    await expect(validate({ ...dto, ...changes })).rejects.toThrow(
      BadRequestException,
    );
  });
});

describe('AuthService', () => {
  const create = jest.fn();
  let service: AuthService;

  beforeEach(async () => {
    create.mockReset().mockResolvedValue({ id: 'user-id' });
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            $transaction: (
              run: (tx: { user: { create: typeof create } }) => Promise<void>,
            ) => run({ user: { create } }),
          },
        },
        { provide: WalletService, useValue: { createWallet: jest.fn() } },
        {
          provide: BankAccountService,
          useValue: { createBankAccount: jest.fn() },
        },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('stores the hash and selects only public fields', async () => {
    await service.registerUser(await validate(dto));
    expect(bcrypt.hash).toHaveBeenCalledWith(dto.password, 10);
    expect(create).toHaveBeenCalledWith({
      data: {
        name: dto.name,
        email: 'amy@example.com',
        passwordHash: 'hashed',
      },
      select: { id: true, name: true, email: true },
    });
  });

  it.each([
    { target: ['email'] },
    {
      modelName: 'User',
      driverAdapterError: {
        cause: { constraint: { index: 'users_email_key' } },
      },
    },
    { driverAdapterError: { cause: { constraint: { fields: ['email'] } } } },
  ])('reports duplicate emails', async (meta) => {
    create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('duplicate', {
        code: 'P2002',
        clientVersion: '7',
        meta,
      }),
    );
    await expect(service.registerUser(await validate(dto))).rejects.toThrow(
      ConflictException,
    );
  });

  it('preserves other unique constraint errors', async () => {
    const error = new Prisma.PrismaClientKnownRequestError('duplicate', {
      code: 'P2002',
      clientVersion: '7',
      meta: {
        driverAdapterError: { cause: { constraint: { index: 'users_pkey' } } },
      },
    });
    create.mockRejectedValue(error);
    await expect(service.registerUser(await validate(dto))).rejects.toBe(error);
  });

  it('preserves unrelated database errors', async () => {
    const error = new Error('offline');
    create.mockRejectedValue(error);
    await expect(service.registerUser(await validate(dto))).rejects.toBe(error);
  });
});
jest.mock('../prisma/prisma.service', () => ({ PrismaService: class {} }));
