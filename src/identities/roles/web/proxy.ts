// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { PagedResult } from '@/generals/dto.js';
import type { GrantDto, RoleCreateDto, RoleDto, RoleListDto, RoleRequestDto, RoleUpdateDto } from '../index.ts';

@Service()
export class RoleProxy {
  readonly http = inject(HttpClient);

  list(body: RoleRequestDto) {
    return firstValueFrom(
      this.http.get<PagedResult<RoleListDto>>(`/api/role/list`, { params: body })
    );
  }

  get(id: string) {
    return firstValueFrom(
      this.http.get<RoleDto>(`/api/role/${id}`)
    );
  }

  create(body: RoleCreateDto) {
    return firstValueFrom(
      this.http.post<void>(`/api/role/create`, body)
    );
  }

  update(id: string, body: RoleUpdateDto) {
    return firstValueFrom(
      this.http.put<void>(`/api/role/update/${id}`, body)
    );
  }

  delete(id: string) {
    return firstValueFrom(
      this.http.delete<void>(`/api/role/delete/${id}`)
    );
  }

  grantList(id: string, body: GrantDto[]) {
    return firstValueFrom(
      this.http.put<void>(`/api/role/grant-list/${id}`, body)
    );
  }

}