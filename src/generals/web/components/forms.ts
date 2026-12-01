import { Injectable } from '@angular/core';
import { FieldState, FieldTree } from '@angular/forms/signals';

@Injectable({
  providedIn: 'root',
})
export class FormsService {
  invalid(state: FieldState<string, string>): boolean {
    return state.touched() && state.invalid();
  }

  error(state: FieldState<string, string>): string {
    return state.errors()[0]?.message ?? '';
  }

  reset<T>(tree: FieldTree<T, string | number, 'writable'>) {
    for (const field of Object.values(tree)) {
      if (typeof field === 'function') {
        field().markAsUntouched();
      }
    }
  }

  styles = {
    popup: { minWidth: '24rem', maxWidth: '95%' },
  };
}
