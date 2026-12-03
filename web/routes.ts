import { provideRouter as provide } from '@angular/router';

import { RouteConfigureContext } from '@/generals/web/router.js';
import config from '@g/web/routes';

export function provideRouter() {
  const context: RouteConfigureContext = {
    layouts: {} as any,
  };
  config(context);
  return provide(Object.values(context.layouts));
}
