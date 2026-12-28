// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { AssistantRequestDto, Entity, ModelCreateDto, ModelDto, ModelListDto, ModelRequestDto, ModelUpdateDto, PagedResult } from '@g/dtos.js';

@Service()
export class ModelProxy {
  readonly http = inject(HttpClient);

  list(body: ModelRequestDto) {
    return firstValueFrom(
      this.http.get<PagedResult<ModelListDto>>(`/api/model/list`, { params: body })
    );
  }

  get(id: string) {
    return firstValueFrom(
      this.http.get<ModelDto>(`/api/model/${id}`)
    );
  }

  create(body: ModelCreateDto) {
    return firstValueFrom(
      this.http.post<ModelDto>(`/api/model/create`, body)
    );
  }

  update(id: string, body: ModelUpdateDto) {
    return firstValueFrom(
      this.http.put<Entity>(`/api/model/update/${id}`, body)
    );
  }

  delete(id: string) {
    return firstValueFrom(
      this.http.delete<Entity>(`/api/model/delete/${id}`)
    );
  }

  assistant(body: AssistantRequestDto) {
    return firstValueFrom(
      this.http.post<any>(`/api/model/assistant`, body)
    );
  }

}