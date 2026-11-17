import { Routes } from '@angular/router';

import general from '@/generals/web/routes.js';
import identity from '@/identities/web/routes.js';

export default [...general, ...identity] as Routes;