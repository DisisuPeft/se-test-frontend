import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { ColabService } from '../../../../core/services/empleado.service';
@Component({
  selector: 'app-dashboard',
  imports: [],
  templateUrl: './dashboard.html',
  styles: ``,
})
export class Dashboard {
  authService = inject(AuthService);
  colabService = inject(ColabService);
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  isUploading = false;
  private imageState = inject(ChangeDetectorRef);
  // console.log(user)
  async ngOnInit() {
    await this.authService.getUser();
    await this.colabService.getColabs();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result as string;
        this.imageState.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

  async onUpload() {
    if (!this.selectedFile) return;

    this.isUploading = true;

    try {
      const response = await this.colabService.newColab(this.selectedFile);
      await this.colabService.getColabs();
      alert('Datos del colaborador subidos con exito.');
      console.log(response);
      this.clearForm();
    } catch (error) {
      alert('Error al procesar la imagen');
      this.isUploading = false;
    } finally {
      this.isUploading = false;
    }
  }

  clearForm() {
    this.selectedFile = null;
    this.previewUrl = null;
  }
}
