import { Route, Routes } from '@angular/router';

export interface RouteConfigureContext {
  root: Routes;
  main: Route;
  console: Route;
  personal: Route;
}
