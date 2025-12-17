import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';

export interface Colaborador {
  id: number;
  nombre: string;
  apellidos: string;
  estado: string;
  municipio: string;
  localidad: string;
}

interface ColabState {
  colaboradores: Colaborador[] | null;
}

@Injectable({
  providedIn: 'root',
})
export class ColabService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = '/api';

  private colabState = signal<ColabState>({
    colaboradores: null,
  });

  readonly colaboradores = computed(() => this.colabState().colaboradores);

  async getColabs(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<{ colab: Colaborador[] }>(`${this.apiUrl}/v1/colaboradores`, {
          withCredentials: true,
        })
      );
      this.setColabs(res.colab);
    } catch (error) {
      console.log(error);
    }
  }

  async newColab(file: File): Promise<any> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await firstValueFrom(
        this.http.post(`${this.apiUrl}/v1/new/colab`, formData, { withCredentials: true })
      );
      return res;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  setColabs(colabs: Colaborador[]): void {
    this.colabState.set({
      colaboradores: colabs,
    });
  }

  clearColabs(): void {
    this.colabState.update((state) => ({
      ...state,
      colaboradores: null,
    }));
  }
}
