import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ResizeByTargetKBRequest } from '../../models/resize.model';

@Component({
  selector: 'app-kb-target-form',
  imports: [FormsModule, CommonModule],
  templateUrl: './kb-target-form.html',
  styleUrl: './kb-target-form.css'
})
export class KBTargetForm {

  @Input()
  disabled = false;

  @Output()
  compressRequested = new EventEmitter<ResizeByTargetKBRequest>();

  // Form inputs
  targetSizeKB: number | null = null;
  format: string = '';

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

  onCompress(): void {
    this.validationMessage = null;

    // Validation: target KB required
    if (this.targetSizeKB === null) {
      this.validationMessage = 'Please enter a target file size in KB.';
      return;
    }

    // Validation: target KB must be positive
    if (this.targetSizeKB <= 0) {
      this.validationMessage = 'Target size must be greater than 0 KB.';
      return;
    }

    this.compressRequested.emit({
      targetSizeKB: this.targetSizeKB,
      format: this.format || undefined
    });
  }
}
