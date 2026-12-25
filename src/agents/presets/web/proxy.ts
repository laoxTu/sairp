// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { Entity, PagedResult, PresetCatalogDto, PresetCreateDto, PresetDto, PresetItemDto, PresetItemListRequestDto, PresetItemRequestDto, PresetListDto, PresetRequestDto, PresetUpdateDto } from '@g/dtos.js';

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
      this.http.post<PresetDto>(`/api/preset/create`, body)
    );
  }

  update(id: string, body: PresetUpdateDto) {
    return firstValueFrom(
      this.http.put<Entity>(`/api/preset/update/${id}`, body)
    );
  }

  delete(id: string) {
    return firstValueFrom(
      this.http.delete<Entity>(`/api/preset/delete/${id}`)
    );
  }

  catalog(id: string) {
    return firstValueFrom(
      this.http.get<PresetCatalogDto>(`/api/preset/catalog/${id}`)
    );
  }

  getItem(id: string, body: PresetItemRequestDto) {
    return firstValueFrom(
      this.http.get<PresetItemDto>(`/api/preset/item/${id}`, { params: body })
    );
  }

  getItemList(id: string, body: PresetItemListRequestDto) {
    return firstValueFrom(
      this.http.get<PresetItemDto[]>(`/api/preset/item/${id}/list`, { params: body })
    );
  }

}