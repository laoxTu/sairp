// AUTO GENERATED FILE. DO NOT EDIT.
  
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { PagedResult } from '@/generals/dto.js';
import type { UserCreateDto, UserDto, UserListDto, UserRequestDto, UserUpdateDto } from '../index.ts';

@Service()
export class UserProxy {
  readonly http = inject(HttpClient);

  list(body: UserRequestDto) {
    return firstValueFrom(
      this.http.get<PagedResult<UserListDto>>(`/api/user/list`, { params: body })
    );
  }

  get(id: string) {
    return firstValueFrom(
      this.http.get<UserDto>(`/api/user/${id}`)
    );
  }

  create(body: UserCreateDto) {
    return firstValueFrom(
      this.http.post<void>(`/api/user/create`, body)
    );
  }

  update(id: string, body: UserUpdateDto) {
    return firstValueFrom(
      this.http.put<void>(`/api/user/update/${id}`, body)
    );
  }

  delete(id: string) {
    return firstValueFrom(
      this.http.delete<void>(`/api/user/delete/${id}`)
    );
  }

}