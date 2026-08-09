import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'compress',
    pathMatch: 'full'
  },
  {
    path: 'compress',
    loadComponent: () =>
      import(
        './features/image-compressor/components/image-compressor/image-compressor'
      ).then(m => m.ImageCompressor)
  }
];