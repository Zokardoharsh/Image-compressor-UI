import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ResizeByDimensionsRequest } from '../../models/resize.model';

@Component({
  selector: 'app-resize-form',
  imports: [FormsModule, CommonModule],
  templateUrl: './resize-form.html',
  styleUrl: './resize-form.css'
})
export class ResizeForm {

  @Input()
  disabled = false;

  @Output()
  resizeRequested = new EventEmitter<ResizeByDimensionsRequest>();

  // Form inputs
  width: number | null = null;
  height: number | null = null;
  format: string = '';
  maintainAspectRatio = false;

  // Supported formats
  formats = ['', 'jpeg', 'jpg', 'png', 'webp'];
  formatLabels: { [key: string]: string } = {
    '': 'Original Format',
    'jpeg': 'JPEG',
    'jpg': 'JPG',
    'png': 'PNG',
    'webp': 'WebP'
  };

  // Validation messages
  validationMessage: string | null = null;

  onResize(): void {
    this.validationMessage = null;

    // Validation: at least one dimension required
    if (!this.width && !this.height) {
      this.validationMessage = 'Please enter at least one dimension (width or height).';
      return;
    }

    // Validation: dimension must be positive
    if ((this.width && this.width <= 0) || (this.height && this.height <= 0)) {
      this.validationMessage = 'Dimensions must be greater than 0.';
      return;
    }

    // Determine aspect ratio behavior
    let maintainAR = this.maintainAspectRatio;

    // Rule: Both dimensions → disable aspect ratio
    if (this.width && this.height) {
      maintainAR = false;
    }
    // Rule: One dimension → enable aspect ratio
    else if (this.width || this.height) {
      maintainAR = true;
    }

    this.resizeRequested.emit({
      width: this.width || 0,
      height: this.height || 0,
      format: this.format || undefined,
      maintainAspectRatio: maintainAR
    });
  }

  /**
   * Toggle aspect ratio checkbox
   * Only relevant if one dimension is provided
   */
  onAspectRatioChange(): void {
    // Clear validation when user interacts
    this.validationMessage = null;
  }
}