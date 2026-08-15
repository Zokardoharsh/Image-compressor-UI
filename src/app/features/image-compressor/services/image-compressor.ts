import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ResizeByDimensionsRequest,
  ResizeByTargetKBRequest,
  ResizeResponse
} from '../models/resize.model';

@Injectable({
  providedIn: 'root'
})
export class ImageCompressorService {

  private readonly apiUrl = 'http://localhost:8080/api/v1/images';

  constructor(
    private readonly http: HttpClient
  ) {}

  /**
   * Feature 1: Resize image to exact dimensions
   * 
   * POST /api/v1/images/resize/dimensions
   * 
   * Rules:
   * - If both width AND height provided → disable aspect ratio (stretch/squeeze)
   * - If only one dimension → enable aspect ratio (auto-calculate other)
   */
  resizeByDimensions(
    file: File,
    options: ResizeByDimensionsRequest
  ): Observable<ResizeResponse> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('width', options.width.toString());
    formData.append('height', options.height.toString());
    
    if (options.format) {
      formData.append('format', options.format);
    }
    
    formData.append('maintainAspectRatio', options.maintainAspectRatio.toString());

    return this.http.post<ResizeResponse>(
      `${this.apiUrl}/resize/dimensions`,
      formData
    );
  }

  /**
   * Feature 2: Compress image to target file size
   * 
   * POST /api/v1/images/resize/target-size
   * 
   * Features:
   * - Automatically maintains aspect ratio
   * - Aspect ratio preserved by dimensional scaling
   * - Output size guaranteed: ≤ target, within ±2KB
   */
  resizeByTargetKB(
    file: File,
    options: ResizeByTargetKBRequest
  ): Observable<ResizeResponse> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('targetSizeKB', options.targetSizeKB.toString());
    
    if (options.format) {
      formData.append('format', options.format);
    }

    return this.http.post<ResizeResponse>(
      `${this.apiUrl}/resize/target-size`,
      formData
    );
  }

  /**
   * Helper: Download image from response URL
   */
  downloadImage(url: string, filename: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Calculate compression statistics from response
   */
  calculateCompressionStats(response: ResizeResponse) {
    const compressionRatio = (1 - response.outputSize / response.originalSize) * 100;
    const sizeReduction = (response.originalSize - response.outputSize) / 1024;
    const aspectRatioPreserved =
      (response.originalWidth / response.originalHeight).toFixed(2) ===
      (response.outputWidth / response.outputHeight).toFixed(2);

    return {
      compressionRatio: Math.round(compressionRatio),
      sizeReduction: Math.round(sizeReduction),
      aspectRatioPreserved
    };
  }
}