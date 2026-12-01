// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Service()
export class PresetProxy {
  readonly http = inject(HttpClient);

  catelog(id: string) {
    return firstValueFrom(
      this.http.get<string[]>(`/api/preset/${id}`)
    );
  }

}