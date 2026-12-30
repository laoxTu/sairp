import { makeEnvironmentProviders } from '@angular/core';

import general from '@/generals/web/provides.js';
import agent from '@/agents/web/provides.js';
import identity from '@/identities/web/provides.js';

export const provideModules = () => makeEnvironmentProviders([
  ...general(),
  ...agent(),
  ...identity(),
]);
