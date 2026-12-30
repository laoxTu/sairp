import { Injectable } from '@angular/core';

import { models } from '@/generated/web/i18n.js';
import {
  PersonalContributor,
  PersonalInfoConfigureContext,
  PersonalMenuConfigureContext,
} from '@/identities/users/web/personal/types.js';

@Injectable({ providedIn: 'root' })
export class AgentPersonalContributor implements PersonalContributor {
  key = 'agent';
  sequence = 10;

  private personalInfo() {
    return {
      label: models.id,
      icon: 'i:l:boxes-linked',
      url: '/personal/model',
    };
  }
  configureMenu(context: PersonalMenuConfigureContext) {
    context.items.push(this.personalInfo());
  }

  configureInfo(context: PersonalInfoConfigureContext): void | Promise<void> {
    context.items.push(this.personalInfo());
  }
}
