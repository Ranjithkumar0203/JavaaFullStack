import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_CONFIG } from './api-config';
import { AuthRequest, AuthResponse } from './auth.models';

const TOKEN_KEY = 'secureapp.jwt';
const USER_KEY = 'secureapp.user';

interface StoredSession {
  token: string | null;
  user: AuthResponse | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(API_CONFIG);
  private readonly storage = inject(DOCUMENT).defaultView?.localStorage;
  private readonly initialSession = this.readSession();
  private readonly user = signal(this.initialSession.user);
  private readonly accessToken = signal(this.initialSession.token);

  readonly currentUser = this.user.asReadonly();
  readonly token = this.accessToken.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null && this.accessToken() !== null);

  login(request: AuthRequest): Observable<AuthResponse> {
    return this.authenticate('login', request);
  }

  register(request: AuthRequest): Observable<AuthResponse> {
    return this.authenticate('register', request);
  }

  logout(): void {
    this.clearStorage();
    this.accessToken.set(null);
    this.user.set(null);
  }

  private authenticate(endpoint: 'login' | 'register', body: AuthRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.config.baseUrl}/auth/${endpoint}`, body)
      .pipe(tap((response) => this.setSession(response)));
  }

  private setSession(response: AuthResponse): void {
    this.storage?.setItem(TOKEN_KEY, response.token);
    this.storage?.setItem(USER_KEY, JSON.stringify(response));
    this.accessToken.set(response.token);
    this.user.set(response);
  }

  private readSession(): StoredSession {
    const token = this.storage?.getItem(TOKEN_KEY) ?? null;
    const raw = this.storage?.getItem(USER_KEY);
    if (!token || !raw) {
      this.clearStorage();
      return { token: null, user: null };
    }

    try {
      return { token, user: JSON.parse(raw) as AuthResponse };
    } catch {
      this.clearStorage();
      return { token: null, user: null };
    }
  }

  private clearStorage(): void {
    this.storage?.removeItem(TOKEN_KEY);
    this.storage?.removeItem(USER_KEY);
  }
}
