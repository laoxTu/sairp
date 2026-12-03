import {
  Provider as AngularProvider,
  EnvironmentProviders,
  InjectionToken,
  Type,
} from '@angular/core';

export interface Registerable {
  readonly key: string;
  readonly sequence?: number;
  readonly dependencies?: readonly string[];
}

export type Provider = EnvironmentProviders | AngularProvider;

export function register<T extends Registerable>(
  token: InjectionToken<T[]>,
  registrar: Type<T>,
): Provider {
  return {
    provide: token,
    useClass: registrar,
    multi: true,
  };
}
