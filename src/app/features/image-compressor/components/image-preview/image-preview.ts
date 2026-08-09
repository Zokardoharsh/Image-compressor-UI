import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges
} from '@angular/core';

@Component({
  selector: 'app-image-preview',
  imports: [],
  templateUrl: './image-preview.html',
  styleUrl: './image-preview.css'
})
export class ImagePreview implements OnChanges, OnDestroy {

  @Input()
  file: File | null = null;

  previewUrl: string | null = null;

  fileName = '';
  fileExtension = '';
  fileType = '';
  fileSize = '';
  imageWidth: number | null = null;
  imageHeight: number | null = null;

  private objectUrl: string | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['file']) {
      this.loadImage();
    }
  }

  private loadImage(): void {

    this.revokeObjectUrl();

    if (!this.file) {
      this.reset();
      return;
    }

    this.fileName = this.file.name;
    this.fileExtension = this.getFileExtension(this.file.name);
    this.fileType = this.getFileType(this.file.type);
    this.fileSize = this.formatFileSize(this.file.size);

    this.objectUrl = URL.createObjectURL(this.file);
    this.previewUrl = this.objectUrl;

    const image = new Image();

    image.onload = () => {
      this.imageWidth = image.naturalWidth;
      this.imageHeight = image.naturalHeight;
    };

    image.src = this.previewUrl;
  }

  private getFileExtension(fileName: string): string {
    const lastDotIndex = fileName.lastIndexOf('.');

    if (lastDotIndex === -1) {
      return '';
    }

    return fileName
      .substring(lastDotIndex + 1)
      .toUpperCase();
  }

  private getFileType(mimeType: string): string {

    switch (mimeType) {
      case 'image/jpeg':
        return 'JPEG';

      case 'image/png':
        return 'PNG';

      case 'image/webp':
        return 'WebP';

      case 'image/gif':
        return 'GIF';

      case 'image/bmp':
        return 'BMP';

      case 'image/tiff':
        return 'TIFF';

      default:
        return mimeType || 'Unknown';
    }
  }

  private formatFileSize(size: number): string {

    if (size < 1024) {
      return `${size} B`;
    }

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(2)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  private reset(): void {
    this.previewUrl = null;

    this.fileName = '';
    this.fileExtension = '';
    this.fileType = '';
    this.fileSize = '';

    this.imageWidth = null;
    this.imageHeight = null;
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  ngOnDestroy(): void {
    this.revokeObjectUrl();
  }
}