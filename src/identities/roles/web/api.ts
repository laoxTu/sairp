import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { PagedResult } from '@/generals/dto.js';

import {
  GrantDto,
  RoleCreateDto,
  RoleListDto,
  RoleRequestDto,
  RoleUpdateDto,
} from '../index.ts';

@Service()
export class RoleApi {
  readonly http = inject(HttpClient);

  list(dto: RoleRequestDto) {
    return firstValueFrom(
      this.http.get<PagedResult<RoleListDto>>('/api/role/list', {
        params: dto,
      }),
    );
  }
  create(dto: RoleCreateDto) {
    return firstValueFrom(this.http.post<void>(`/api/role/create`, dto));
  }
  update(id: string, dto: RoleUpdateDto) {
    return firstValueFrom(this.http.put<void>(`/api/role/update/${id}`, dto));
  }
  delete(id: string) {
    return firstValueFrom(this.http.delete<void>(`/api/role/delete/${id}`));
  }
  grant(id: string, dto: GrantDto[]) {
    return firstValueFrom(
      this.http.post<void>(`/api/role/grant-list/${id}`, dto),
    );
  }
}
