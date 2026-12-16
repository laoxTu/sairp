import { Injectable } from '@angular/core';

import { SpaceService } from '@/spaces/web/service.js';
import { ItemTypeDescriptor, SpaceTreeMember } from '@/spaces/web/types.js';

@Injectable()
export class PresetSpaceService extends SpaceService {
  getEditor(member: SpaceTreeMember): ItemTypeDescriptor {
    throw new Error('Method not implemented.');
  }
  constructor() {
    super();
  }
}
