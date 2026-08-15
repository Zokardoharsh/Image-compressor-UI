# Phase 1 Frontend-Backend API Mapping

## Overview

This document maps Angular frontend (GO-IMAGE UI) components and services to the Go backend (GO-IMAGE) API endpoints.

---

## API Endpoints Summary

### Backend Endpoints (Go-Kit)

| Feature | Method | Endpoint | Purpose |
|---------|--------|----------|---------|
| **Resize by Dimensions** | `POST` | `/api/v1/images/resize/dimensions` | Resize to exact width/height |
| **Resize by Target KB** | `POST` | `/api/v1/images/resize/target-size` | Compress to target file size |
| **Health Check** | `GET` | `/health` | Service availability check |

### Request/Response Models

#### 1. Resize by Dimensions

**Endpoint**: `POST /api/v1/images/resize/dimensions`

**Request** (multipart/form-data):
```json
{
  "image": <File>,
  "width": 800,
  "height": 600,
  "format": "jpeg",  // Optional: jpeg, jpg, png, webp
  "maintainAspectRatio": false
}
```

**Response** (200 OK):
```json
{
  "message": "Image resized successfully",
  "originalFilename": "photo.jpg",
  "outputFilename": "resized_photo.jpg.jpeg",
  "originalSize": 2048000,
  "outputSize": 512000,
  "originalWidth": 1600,
  "originalHeight": 1200,
  "outputWidth": 800,
  "outputHeight": 600,
  "format": "jpeg",
  "downloadUrl": "resized/path.jpeg"
}
```

---

#### 2. Resize by Target KB

**Endpoint**: `POST /api/v1/images/resize/target-size`

**Request** (multipart/form-data):
```json
{
  "image": <File>,
  "targetSizeKB": 300,
  "format": "jpeg"  // Optional: jpeg, jpg, png, webp
}
```

**Response** (200 OK):
```json
{
  "message": "Image compressed to target size successfully",
  "originalFilename": "large-photo.jpg",
  "outputFilename": "compressed_large-photo.jpg.jpeg",
  "originalSize": 5120000,
  "outputSize": 307200,
  "originalWidth": 4000,
  "originalHeight": 3000,
  "outputWidth": 3200,
  "outputHeight": 2400,
  "format": "jpeg",
  "downloadUrl": "resized/path.jpeg"
}
```

---

## Frontend Architecture

### Component Hierarchy

```
app-image-compressor (Main Container)
├── app-image-upload (Upload image)
├── app-image-preview (Show preview)
├── app-resize-tabs (Tab selector)
│   ├── Tab 1: Resize by Dimensions
│   │   └── app-resize-form (dimension inputs)
│   └── Tab 2: Resize by Target KB
│       └── app-kb-target-form (KB inputs)
└── app-compression-result (Show result + download)
```

### Services

```
ImageCompressorService
├── resizeByDimensions(file, options) → Observable<ResizeResponse>
├── resizeByTargetKB(file, options) → Observable<ResizeResponse>
└── downloadImage(url) → void
```

### Models

```
ResizeByDimensionsRequest {
  width: number
  height: number
  format?: string
  maintainAspectRatio: boolean
}

ResizeByTargetKBRequest {
  targetSizeKB: number
  format?: string
}

ResizeResponse {
  message: string
  originalFilename: string
  outputFilename: string
  originalSize: number
  outputSize: number
  originalWidth: number
  originalHeight: number
  outputWidth: number
  outputHeight: number
  format: string
  downloadUrl: string
}
```

---

## Current Frontend Issues & Required Changes

### Issue 1: Incorrect API Endpoint
**Current**:
```typescript
resizeImage(file, options) {
  return this.http.post<ResizeResponse>(
    `${this.apiUrl}/resize`,  // ❌ WRONG
    formData
  );
}
```

**Should be**:
```typescript
resizeByDimensions(file, options) {
  return this.http.post<ResizeResponse>(
    `${this.apiUrl}/resize/dimensions`,  // ✅ CORRECT
    formData
  );
}
```

---

### Issue 2: Missing KB-Target Compression Feature
**Current**: Only supports resize by dimensions

**Required**:
```typescript
resizeByTargetKB(file: File, options: ResizeByTargetKBRequest) {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('targetSizeKB', options.targetSizeKB.toString());
  formData.append('format', options.format || '');
  
  return this.http.post<ResizeResponse>(
    `${this.apiUrl}/resize/target-size`,
    formData
  );
}
```

---

### Issue 3: Response Model Mismatch
**Current**:
```typescript
export interface ResizeResponse {
  imageId: string;
  message: string;
}
```

**Should be**:
```typescript
export interface ResizeResponse {
  message: string;
  originalFilename: string;
  outputFilename: string;
  originalSize: number;
  outputSize: number;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  format: string;
  downloadUrl: string;
}
```

---

### Issue 4: No Format Selection
**Current**: Form doesn't have format dropdown

**Required**: Add format selector
```typescript
export interface ResizeByDimensionsRequest {
  width: number;
  height: number;
  format?: string; // "jpeg", "jpg", "png", "webp"
  maintainAspectRatio: boolean;
}
```

---

### Issue 5: No Tab Navigation Between Features
**Current**: Only resize by dimensions form visible

**Required**: Add tabs/toggle for both features
- Tab 1: Resize by Dimensions (width/height)
- Tab 2: Resize by Target KB (target KB size)

---

## Frontend Implementation Checklist

### ✅ Models
- [ ] Create `resize-by-dimensions.model.ts` with proper interface
- [ ] Create `resize-by-target-kb.model.ts` with KB-specific fields
- [ ] Create `resize-response.model.ts` matching backend response
- [ ] Add format enum: `ImageFormat = { JPEG, JPG, PNG, WEBP }`

### ✅ Service
- [ ] Update `image-compressor.service.ts` with both methods
- [ ] Fix endpoint paths: `/resize/dimensions` and `/resize/target-size`
- [ ] Add format parameter to both methods
- [ ] Implement error handling for HTTP responses

### ✅ Components
- [ ] Update `image-compressor.ts` main component
- [ ] Update `resize-form.ts` for dimension feature
- [ ] Create `kb-target-form.ts` for KB feature
- [ ] Create `resize-tabs.ts` or use NgIf for tab navigation
- [ ] Update `compression-result.ts` to show all response fields
- [ ] Update `image-preview.ts` to display original image

### ✅ Templates
- [ ] Add tabs/navigation between features
- [ ] Add format dropdown (jpeg, png, webp)
- [ ] Add validation messages
- [ ] Show progress during resize
- [ ] Display results with download button

### ✅ Styling
- [ ] Match design system
- [ ] Show file size reduction percentage
- [ ] Display before/after dimensions

---

## Feature-by-Feature Implementation

### Feature 1: Resize by Dimensions

**User Flow**:
1. Upload image
2. Preview original
3. Enter width and/or height
4. (Optional) Check "maintain aspect ratio"
5. (Optional) Select output format
6. Click "Resize"
7. See result with dimensions
8. Download processed image

**Angular Components**:
- Input: width, height (both required but only one can be provided if AR maintained)
- Input: format dropdown (default = original format)
- Input: checkbox for aspect ratio
- Button: "Resize"
- Output: image preview, dimensions, file size

**Backend Call**:
```bash
POST /api/v1/images/resize/dimensions
- image: <File>
- width: 800
- height: 600
- format: "jpeg"
- maintainAspectRatio: false
```

---

### Feature 2: Resize by Target KB

**User Flow**:
1. Upload image
2. Preview original
3. Enter target file size in KB
4. (Optional) Select output format
5. Click "Compress"
6. See result with new size/dimensions
7. Download processed image

**Angular Components**:
- Input: target size in KB (number)
- Input: format dropdown (default = original format)
- Button: "Compress"
- Output: image preview, new dimensions, file size, compression %

**Backend Call**:
```bash
POST /api/v1/images/resize/target-size
- image: <File>
- targetSizeKB: 300
- format: "jpeg"
```

---

## Implementation Guide

### Step 1: Create Models

**File**: `src/app/features/image-compressor/models/resize.model.ts`

```typescript
export enum ImageFormat {
  JPEG = 'jpeg',
  JPG = 'jpg',
  PNG = 'png',
  WEBP = 'webp'
}

export interface ResizeByDimensionsRequest {
  width: number;
  height: number;
  format?: ImageFormat | string;
  maintainAspectRatio: boolean;
}

export interface ResizeByTargetKBRequest {
  targetSizeKB: number;
  format?: ImageFormat | string;
}

export interface ResizeResponse {
  message: string;
  originalFilename: string;
  outputFilename: string;
  originalSize: number;
  outputSize: number;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  format: string;
  downloadUrl: string;
}
```

---

### Step 2: Update Service

**File**: `src/app/features/image-compressor/services/image-compressor.service.ts`

```typescript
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

  constructor(private readonly http: HttpClient) {}

  // Feature 1: Resize by Dimensions
  resizeByDimensions(
    file: File,
    options: ResizeByDimensionsRequest
  ): Observable<ResizeResponse> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('width', options.width.toString());
    formData.append('height', options.height.toString());
    formData.append('format', options.format || '');
    formData.append('maintainAspectRatio', options.maintainAspectRatio.toString());

    return this.http.post<ResizeResponse>(
      `${this.apiUrl}/resize/dimensions`,
      formData
    );
  }

  // Feature 2: Resize by Target KB
  resizeByTargetKB(
    file: File,
    options: ResizeByTargetKBRequest
  ): Observable<ResizeResponse> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('targetSizeKB', options.targetSizeKB.toString());
    formData.append('format', options.format || '');

    return this.http.post<ResizeResponse>(
      `${this.apiUrl}/resize/target-size`,
      formData
    );
  }

  // Download helper
  downloadImage(url: string, filename: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  }
}
```

---

### Step 3: Update Main Component

**File**: `src/app/features/image-compressor/components/image-compressor/image-compressor.ts`

```typescript
import { Component, ChangeDetectorRef } from '@angular/core';
import { ImageUpload } from '../image-upload/image-upload';
import { ImagePreview } from '../image-preview/image-preview';
import { ResizeForm } from '../resize-form/resize-form';
import { KBTargetForm } from '../kb-target-form/kb-target-form';
import { CompressionResult } from '../compression-result/compression-result';
import {
  ImageCompressorService,
  ResizeResponse
} from '../../services/image-compressor.service';
import {
  ResizeByDimensionsRequest,
  ResizeByTargetKBRequest
} from '../../models/resize.model';

@Component({
  selector: 'app-image-compressor',
  imports: [
    ImageUpload,
    ImagePreview,
    ResizeForm,
    KBTargetForm,
    CompressionResult
  ],
  templateUrl: './image-compressor.html',
  styleUrl: './image-compressor.css'
})
export class ImageCompressor {
  selectedFile: File | null = null;
  isProcessing = false;
  resizeResult: ResizeResponse | null = null;
  errorMessage: string | null = null;
  activeTab: 'dimensions' | 'kb' = 'dimensions';

  constructor(
    private readonly imageCompressorService: ImageCompressorService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  onImageSelected(file: File): void {
    this.selectedFile = file;
    this.resizeResult = null;
    this.errorMessage = null;
  }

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
          this.isProcessing = false;
          this.resizeResult = response;
          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          this.isProcessing = false;
          this.errorMessage =
            error.error?.error || 'Failed to resize image. Please try again.';
          this.changeDetectorRef.detectChanges();
        }
      });
  }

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
          this.isProcessing = false;
          this.resizeResult = response;
          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          this.isProcessing = false;
          this.errorMessage =
            error.error?.error || 'Failed to compress image. Please try again.';
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  switchTab(tab: 'dimensions' | 'kb'): void {
    this.activeTab = tab;
    this.resizeResult = null;
    this.errorMessage = null;
  }

  onDownload(): void {
    if (!this.resizeResult) return;

    this.imageCompressorService.downloadImage(
      this.resizeResult.downloadUrl,
      this.resizeResult.outputFilename
    );
  }
}
```

---

### Step 4: Create KB Target Form Component

**File**: `src/app/features/image-compressor/components/kb-target-form/kb-target-form.ts`

```typescript
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ResizeByTargetKBRequest,
  ImageFormat
} from '../../models/resize.model';

@Component({
  selector: 'app-kb-target-form',
  imports: [FormsModule],
  templateUrl: './kb-target-form.html',
  styleUrl: './kb-target-form.css'
})
export class KBTargetForm {
  @Input() disabled = false;
  @Output() compressRequested = new EventEmitter<ResizeByTargetKBRequest>();

  targetSizeKB: number | null = null;
  selectedFormat: ImageFormat | '' = '';

  formats = ['jpeg', 'jpg', 'png', 'webp'];

  onCompress(): void {
    if (this.targetSizeKB === null || this.targetSizeKB <= 0) {
      return;
    }

    this.compressRequested.emit({
      targetSizeKB: this.targetSizeKB,
      format: this.selectedFormat || undefined
    });
  }
}
```

---

## Testing Checklist

### Frontend Testing
- [ ] Upload image (jpg, png, webp)
- [ ] Resize by dimensions
  - [ ] Both width and height
  - [ ] Only width (with aspect ratio)
  - [ ] Only height (with aspect ratio)
  - [ ] Different formats
- [ ] Compress by target KB
  - [ ] 50KB target
  - [ ] 300KB target
  - [ ] Different formats
- [ ] Error handling
  - [ ] No file selected
  - [ ] Invalid dimensions
  - [ ] Invalid KB size
  - [ ] Network errors
- [ ] Result display
  - [ ] All metrics shown
  - [ ] Download button works
  - [ ] Compression % calculated correctly

---

## Environment Configuration

### Development (localhost)
```typescript
private readonly apiUrl = 'http://localhost:8080/api/v1/images';
```

### Production
```typescript
private readonly apiUrl = 'https://www.image.processor.zeeas.com/api/v1/images';
```

Use environment files:
```typescript
// environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api/v1/images'
};

// environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://www.image.processor.zeeas.com/api/v1/images'
};
```

Then in service:
```typescript
import { environment } from '../../../../../environments/environment';

export class ImageCompressorService {
  private readonly apiUrl = `${environment.apiUrl}/images`;
}
```

---

## Summary

| Aspect | Current | Required |
|--------|---------|----------|
| Endpoints | 1 (wrong path) | 2 (correct paths) |
| Features | Dimensions only | Dimensions + KB |
| Models | Incomplete | Complete + proper interfaces |
| Format support | None | All 4 formats |
| Validation | None | Full validation |
| Error handling | Basic | Comprehensive |
| UI | Single form | Tabbed/toggled dual forms |
| Download | Not implemented | Full implementation |

**Status**: 🔴 NOT READY - Multiple issues blocking proper functionality
**Action**: Implement all changes above to match backend API
