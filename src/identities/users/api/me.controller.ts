import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { Controller, Get } from '@nestjs/common';

import type { UserToken } from '@/identities/users/api/models.js';
import type { UserTokenDto } from '@/identities/users/dto.js';

import { UserService } from './service.js';

@Controller('auth')
@Can.Anyone()
export class MeController {
  constructor(private readonly users: UserService) {}
  @Get('me')
  async me(@CurrentUser() user: UserToken): Promise<UserTokenDto> {
    return { ...user, grantedList: await this.users.grant.list(user) };
  }
}
