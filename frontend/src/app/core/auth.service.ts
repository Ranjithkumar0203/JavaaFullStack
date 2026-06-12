import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_CONFIG } from './api-config';
import { AuthRequest, AuthResponse } from './auth.models';

const TOKEN_KEY = 'secureapp.jwt';
const USER_KEY = 'secureapp.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);

  readonly currentUser = signal<AuthResponse | null>(this.readUser());

  login(request: AuthRequest) {
    return this.http.post<AuthResponse>(`${this.config.baseUrl}/auth/login`, request).pipe(
      tap((response) => this.setSession(response)),
    );
  }

  register(request: AuthRequest) {
    return this.http.post<AuthResponse>(`${this.config.baseUrl}/auth/register`, request).pipe(
      tap((response) => this.setSession(response)),
    );
  }

  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
  }

  private setSession(response: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(response));
    this.currentUser.set(response);
  }

  private readUser(): AuthResponse | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }
}
