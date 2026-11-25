import { Route } from '@angular/router';

const layouts = ['main', 'sign', 'blank', 'console'] as const;

export interface RouteConfigureContext {
  layouts: Record<(typeof layouts)[number], Route>;
}
