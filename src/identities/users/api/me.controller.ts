import { CurrentUser } from '@nestjs/authentication';
import { Controller, Get } from '@nestjs/common';

import type { User } from '@/identities/users/api/models.js';
import type { UserDto } from '@/identities/users/dto.js';

@Controller('auth')
export class MeController {
  @Get('me')
  me(@CurrentUser() user: User): UserDto {
    return user;
  }
}
