import { Injectable } from '@angular/core';
import { FieldState } from '@angular/forms/signals';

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
}
