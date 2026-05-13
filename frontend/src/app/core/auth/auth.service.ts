import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, switchMap, map } from 'rxjs';
import { map as rxMap, switchMap as rxSwitchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

export interface UserResponse {
  id: string;
  email: string;
  username: string;
  role: string;
  language_pref: string;
  avatar_url?: string;
  bio?: string;
  first_name?: string;
  last_name?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly API_URL = `${environment.apiUrl}/v1/auth`;
  private readonly USERS_URL = `${environment.apiUrl}/v1/users`;
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_KEY = 'refresh_token';

  currentUser = signal<UserResponse | null>(null);
  isLoggedIn = signal<boolean>(!!this.getToken());

  /** Fetch /users/me if a token exists — populates currentUser() for role checks */
  loadUserProfile(): Observable<UserResponse | null> {
    const token = this.getToken();
    if (!token) {
      this.isLoggedIn.set(false);
      return of(null);
    }
    return this.http.get<UserResponse>(`${this.USERS_URL}/me`).pipe(
      tap(user => {
        this.currentUser.set(user);
        this.isLoggedIn.set(true);
      }),
      catchError(() => {
        // Token expired/invalid — clear it
        this.clearSession();
        return of(null);
      })
    );
  }

  login(credentials: any): Observable<TokenResponse> {
    const formData = new URLSearchParams();
    formData.set('username', credentials.username);
    formData.set('password', credentials.password);

    return this.http.post<TokenResponse>(`${this.API_URL}/login`, formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }).pipe(
      tap(res => {
        localStorage.setItem(this.TOKEN_KEY, res.access_token);
        localStorage.setItem(this.REFRESH_KEY, res.refresh_token);
        this.isLoggedIn.set(true);
      }),
      // Ensure profile is loaded and the observable completes BEFORE the main login call finishes
      switchMap(res => this.loadUserProfile().pipe(
        map(() => res) // return original token response
      ))
    );
  }

  register(userData: any): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.API_URL}/register`, userData);
  }

  logout() {
    this.clearSession();
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return typeof window !== 'undefined' ? localStorage.getItem(this.TOKEN_KEY) : null;
  }

  private clearSession(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
  }
}
