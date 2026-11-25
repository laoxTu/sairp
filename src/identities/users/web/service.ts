import { Injectable } from '@angular/core';

import { UserDtoBase } from '@/identities/users/index.js';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  avatar(user?: UserDtoBase) {
    if (!user) return { image: undefined, label: 'A' };
    return {
      image: user.avatar || undefined,
      label: user.avatar ? undefined : this.initials(user.name || user.email),
    };
  }

  private initials(value: string): string {
    return value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  }
}
