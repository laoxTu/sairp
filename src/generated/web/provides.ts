import { makeEnvironmentProviders } from '@angular/core';

import general from '@/generals/web/provides.js';

export function provideModules() {
  return makeEnvironmentProviders([...general()]);
}
