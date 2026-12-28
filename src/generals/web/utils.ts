import { pattern, required, SchemaPath } from '@angular/forms/signals';

import { generals } from '@/generals/web/i18n.js';

export * from '../utils.js';

export type FormModel<T, TK extends keyof T> = {
  [K in TK]-?: NonNullable<T[K]>;
};

export const forms = {
  restrict<T>() {
    return <const TK extends keyof T>(
      fields: readonly TK[],
      view: FormModel<T, NoInfer<TK>>,
    ) =>
      ({
        fields,
        view,
        default() {
          return structuredClone(view);
        },
        mapAtob(t: Partial<T>, keys?: readonly TK[]): FormModel<T, TK> {
          keys ??= fields;
          return {
            ...t,
            ...(Object.fromEntries(
              keys.map((key) => [key, t[key] ?? view[key]]),
            ) as FormModel<T, TK>),
          };
        },
        mapBtoa(t: FormModel<T, TK>, keys?: readonly TK[]): T {
          keys ??= [];
          return {
            ...t,
            ...Object.fromEntries(
              keys.map((key) => [
                key,
                Object.is(t[key], view[key]) ? undefined : t[key],
              ]),
            ),
          } as T;
        },
      }) as const;
  },
  validate: {
    required: <T>(schema: SchemaPath<T>, name: string) =>
      required(schema, {
        message: generals.warn.required(name),
      }),
    code: (schema: SchemaPath<string>) => {
      pattern(schema, /^[a-zA-Z0-9_]+$/, {
        message: generals.warn.invalidCode,
      });
    },
  },
};
