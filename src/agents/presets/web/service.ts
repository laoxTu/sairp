import { Injectable } from '@angular/core';

import { SpaceService } from '@/spaces/web/service.js';

@Injectable()
export class PresetSpaceService extends SpaceService {
  constructor() {
    super();
  }
}
