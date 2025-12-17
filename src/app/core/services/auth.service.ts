import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

//tipos

export interface User {
  id: number;
  name: string;
  email: string;
}

interface AuthState {
  isAuth: boolean;
  isLoading: boolean;
  user: User | null;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = '/api';

  //estado reactivo    ---reactividad en angular
  private authState = signal<AuthState>({
    isAuth: false,
    isLoading: true,
    user: null,
  });

  //getters solo lectura, similar a useAppSelector de next.js
  readonly isAuth = computed(() => this.authState().isAuth);
  readonly isLoading = computed(() => this.authState().isLoading);
  readonly user = computed(() => this.authState().user);

  //endpoint, parece que no se divide por apiSlice y slice
  async login(email: string, password: string): Promise<void> {
    await firstValueFrom(
      this.http.post(`${this.apiUrl}/v1/auth/login`, { email, password }, { withCredentials: true })
    );

    this.setAuth();
    this.finishInitialLoad();
  }

  async checkAuth(): Promise<boolean> {
    try {
      //fuente de verdad --> peticion al backend
      await this.getUser();
      this.setAuth();
      return true;
    } catch {
      return false;
    }
  }

  async getUser(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<{ user: User }>(`${this.apiUrl}/v1/user/me`, { withCredentials: true })
      );
      this.setUser(res.user);
    } catch (error) {
      this.clearUser();
      throw error;
    }
  }

  async refresh(): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/v1/auth/refresh`, {}, { withCredentials: true })
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  async closeSession(): Promise<void> {
    try {
      this.logout();
      this.clearUser();

      await firstValueFrom(
        this.http.post(`${this.apiUrl}/v1/auth/logout`, {}, { withCredentials: true })
      );
    } catch (error) {
      console.error(error);
    } finally {
      this.router.navigate(['']);
    }
  }

  //mutations

  setAuth(): void {
    this.authState.update((state) => ({
      ...state,
      isAuth: true,
    }));
  }

  logout(): void {
    this.authState.update((state) => ({
      ...state,
      isAuth: false,
    }));
  }

  finishInitialLoad(): void {
    this.authState.update((state) => ({
      ...state,
      isLoading: false,
    }));
  }

  setUser(user: User): void {
    this.authState.set({
      user,
      isAuth: true,
      isLoading: false,
    });
  }

  clearUser(): void {
    this.authState.update((state) => ({
      ...state,
      user: null,
    }));
  }

  reset(): void {
    this.authState.update((state) => ({
      ...state,
      isAuth: false,
    }));
  }
}
