import { Injectable } from '@angular/core';

import { users } from '@/generated/web/i18n.js';

import {
  PersonalContributor,
  PersonalInfoConfigureContext,
  PersonalMenuConfigureContext,
} from '../users/web/personal/types.js';

@Injectable({ providedIn: 'root' })
export class IdentityPersonalContributor implements PersonalContributor {
  key = 'user';
  sequence = 0;

  private personalInfo() {
    return {
      label: users.dict.info,
      icon: 'i:l:user',
      url: '/personal',
    };
  }

  configureMenu(context: PersonalMenuConfigureContext) {
    context.items.push(this.personalInfo());
  }

  configureInfo(context: PersonalInfoConfigureContext) {
    context.items.push(this.personalInfo());
  }
}
