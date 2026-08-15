import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ResizeResponse, CompressionStats } from '../../models/resize.model';
import { ImageCompressorService } from '../../services/image-compressor';

@Component({
  selector: 'app-compression-result',
  imports: [CommonModule],
  templateUrl: './compression-result.html',
  styleUrl: './compression-result.css'
})
export class CompressionResult {

  @Input()
  result: ResizeResponse | null = null;

  @Output()
  download = new EventEmitter<void>();

  compressionStats: CompressionStats | null = null;

  constructor(private imageCompressorService: ImageCompressorService) {}

  ngOnInit(): void {
    if (this.result) {
      this.compressionStats = this.imageCompressorService.calculateCompressionStats(this.result);
    }
  }

  onDownload(): void {
    this.download.emit();
  }

  /**
   * Format bytes to human-readable size
   */
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}