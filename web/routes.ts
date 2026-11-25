import { provideRouter as provide } from '@angular/router';

import { RouteConfigureContext } from '@/generals/web/index';
import config from '@/generated/web/routes';

export function provideRouter() {
  const context: RouteConfigureContext = {
    layouts: {} as any,
  };
  config(context);
  return provide(Object.values(context.layouts));
}
