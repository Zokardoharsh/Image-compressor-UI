import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResizeOptions } from '../models/resize.model';

// export interface ResizeOptions {
//   width: number;
//   height: number;
//   maintainAspectRatio: boolean;
// }

export interface ResizeResponse {
  imageId: string;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ImageCompressorService {

  private readonly apiUrl =
    'http://localhost:8080/api/v1/images';

  constructor(
    private readonly http: HttpClient
  ) {}

  resizeImage(
  file: File,
  options: ResizeOptions
): Observable<ResizeResponse> {

  const formData = new FormData();

  formData.append('image', file);
  formData.append('width', options.width.toString());
  formData.append('height', options.height.toString());
  formData.append(
    'maintainAspectRatio',
    options.maintainAspectRatio.toString()
  );

  return this.http.post<ResizeResponse>(
    `${this.apiUrl}/resize`,
    formData
  );
}
}