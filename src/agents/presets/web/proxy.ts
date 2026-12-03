// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { PresetCreateDto, PresetDto, PresetListDto, PresetRequestDto, PresetUpdateDto, PagedResult } from '@g/dtos.js';

@Service()
export class PresetProxy {
  readonly http = inject(HttpClient);

  list(body: PresetRequestDto) {
    return firstValueFrom(
      this.http.get<PagedResult<PresetListDto>>(`/api/preset/list`, { params: body })
    );
  }

  get(id: string) {
    return firstValueFrom(
      this.http.get<PresetDto>(`/api/preset/${id}`)
    );
  }

  create(body: PresetCreateDto) {
    return firstValueFrom(
      this.http.post<void>(`/api/preset/create`, body)
    );
  }

  update(id: string, body: PresetUpdateDto) {
    return firstValueFrom(
      this.http.put<void>(`/api/preset/update/${id}`, body)
    );
  }

  delete(id: string) {
    return firstValueFrom(
      this.http.delete<void>(`/api/preset/delete/${id}`)
    );
  }

}