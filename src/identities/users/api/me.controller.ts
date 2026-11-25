import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { Controller, Get } from '@nestjs/common';

import type { UserToken } from '@/identities/users/api/models.js';
import type { UserTokenDto } from '@/identities/users/dto.js';

import { UsersService } from './service.ts';

@Controller('auth')
@Can.Anyone()
export class MeController {
  constructor(private readonly users: UsersService) {}
  @Get('me')
  async me(@CurrentUser() user: UserToken): Promise<UserTokenDto> {
    return { ...user, grantedList: await this.users.listGranted(user) };
  }
}
