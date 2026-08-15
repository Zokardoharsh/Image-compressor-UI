import {
  ChangeDetectorRef,
  Component,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { ImageUpload } from '../image-upload/image-upload';
import { ResizeForm } from '../resize-form/resize-form';
import { KBTargetForm } from '../kb-target-form/kb-target-form';
import { ImagePreview } from '../image-preview/image-preview';
import { CompressionResult } from '../compression-result/compression-result';

import {
  ImageCompressorService
} from '../../services/image-compressor';

import {
  ResizeByDimensionsRequest,
  ResizeByTargetKBRequest,
  ResizeResponse
} from '../../models/resize.model';

type ResizeMode = 'dimensions' | 'target-kb';

@Component({
  selector: 'app-image-compressor',
  imports: [
    CommonModule,
    ImageUpload,
    ImagePreview,
    ResizeForm,
    KBTargetForm,
    CompressionResult
  ],
  templateUrl: './image-compressor.html',
  styleUrl: './image-compressor.css'
})
export class ImageCompressor implements OnInit {

  selectedFile: File | null = null;
  selectedFilePreviewUrl: string | null = null;

  isProcessing = false;

  resizeResult: ResizeResponse | null = null;

  errorMessage: string | null = null;

  // Feature toggle
  resizeMode: ResizeMode = 'dimensions';

  constructor(
    private readonly imageCompressorService: ImageCompressorService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Initialize component if needed
  }

  onImageSelected(file: File): void {
    this.selectedFile = file;
    
    // Create preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      this.selectedFilePreviewUrl = e.target?.result as string;
      this.changeDetectorRef.detectChanges();
    };
    reader.readAsDataURL(file);

    this.resizeResult = null;
    this.errorMessage = null;
  }

  /**
   * Feature 1: Resize by dimensions
   */
  onResizeByDimensionsRequested(options: ResizeByDimensionsRequest): void {
    if (!this.selectedFile) {
      this.errorMessage = 'Please select an image first.';
      return;
    }

    this.isProcessing = true;
    this.resizeResult = null;
    this.errorMessage = null;

    this.imageCompressorService
      .resizeByDimensions(this.selectedFile, options)
      .subscribe({
        next: (response) => {
          console.log('Resize by dimensions successful:', response);

          this.isProcessing = false;
          this.resizeResult = response;
          this.changeDetectorRef.detectChanges();
        },

        error: (error) => {
          console.error('Resize by dimensions failed:', error);

          this.isProcessing = false;

          this.errorMessage =
            error.error?.error ||
            'Unable to resize the image. Please try again.';

          this.changeDetectorRef.detectChanges();
        }
      });
  }

  /**
   * Feature 2: Resize by target KB
   */
  onResizeByTargetKBRequested(options: ResizeByTargetKBRequest): void {
    if (!this.selectedFile) {
      this.errorMessage = 'Please select an image first.';
      return;
    }

    this.isProcessing = true;
    this.resizeResult = null;
    this.errorMessage = null;

    this.imageCompressorService
      .resizeByTargetKB(this.selectedFile, options)
      .subscribe({
        next: (response) => {
          console.log('Resize by target KB successful:', response);

          this.isProcessing = false;
          this.resizeResult = response;
          this.changeDetectorRef.detectChanges();
        },

        error: (error) => {
          console.error('Resize by target KB failed:', error);

          this.isProcessing = false;

          this.errorMessage =
            error.error?.error ||
            'Unable to compress the image. Please try again.';

          this.changeDetectorRef.detectChanges();
        }
      });
  }

  /**
   * Switch between resize modes
   */
  switchMode(mode: ResizeMode): void {
    this.resizeMode = mode;
    this.resizeResult = null;
    this.errorMessage = null;
  }

  /**
   * Download processed image
   */
  downloadResult(): void {
    if (!this.resizeResult) return;

    this.imageCompressorService.downloadImage(
      this.resizeResult.downloadUrl,
      this.resizeResult.outputFilename
    );
  }
}