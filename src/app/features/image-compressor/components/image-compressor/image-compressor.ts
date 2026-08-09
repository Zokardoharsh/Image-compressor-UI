import {
  ChangeDetectorRef,
  Component
} from '@angular/core';

import { ImageUpload } from '../image-upload/image-upload';
import { ResizeForm } from '../resize-form/resize-form';
import { ImagePreview } from '../image-preview/image-preview';
import { CompressionResult } from '../compression-result/compression-result';

import {
  ImageCompressorService,
  ResizeResponse
} from '../../services/image-compressor';

import { ResizeOptions } from '../../models/resize.model';

@Component({
  selector: 'app-image-compressor',
  imports: [
    ImageUpload,
    ImagePreview,
    ResizeForm,
    CompressionResult
  ],
  templateUrl: './image-compressor.html',
  styleUrl: './image-compressor.css'
})
export class ImageCompressor {

  selectedFile: File | null = null;

  isResizing = false;

  resizeResult: ResizeResponse | null = null;

  errorMessage: string | null = null;

  constructor(
    private readonly imageCompressorService: ImageCompressorService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  onImageSelected(file: File): void {

    this.selectedFile = file;

    this.resizeResult = null;
    this.errorMessage = null;
  }

  onResizeRequested(options: ResizeOptions): void {

    if (!this.selectedFile) {
      this.errorMessage = 'Please select an image first.';
      return;
    }

    this.isResizing = true;
    this.resizeResult = null;
    this.errorMessage = null;

    this.imageCompressorService
      .resizeImage(this.selectedFile, options)
      .subscribe({
        next: (response) => {

          console.log('Resize successful:', response);

          this.isResizing = false;
          this.resizeResult = response;

          console.log('resizeResult:', this.resizeResult);

          this.changeDetectorRef.detectChanges();
        },

        error: (error) => {

          console.error('Resize failed:', error);

          this.isResizing = false;

          this.errorMessage =
            'Unable to resize the image. Please try again.';

          this.changeDetectorRef.detectChanges();
        }
      });
  }
}