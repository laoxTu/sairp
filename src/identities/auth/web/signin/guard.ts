import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

import { AuthService } from '../auth.service.js';

// 已登录的人员无法访问登录页，直接跳转主页
@Injectable({ providedIn: 'root' })
export class UnsignedGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  async canActivate() {
    if (await this.authService.currentUserAsync()) {
      return this.router.createUrlTree(['/']);
    }
    return true;
  }
}
