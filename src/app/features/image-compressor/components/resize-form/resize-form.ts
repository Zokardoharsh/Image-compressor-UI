import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface ResizeOptions {
  width: number;
  height: number;
  maintainAspectRatio: boolean;
}

@Component({
  selector: 'app-resize-form',
  imports: [FormsModule],
  templateUrl: './resize-form.html',
  styleUrl: './resize-form.css'
})
export class ResizeForm {

  @Input()
  disabled = false;

  @Output()
  resizeRequested = new EventEmitter<ResizeOptions>();

  width: number | null = null;
  height: number | null = null;

  maintainAspectRatio = false;

  onResize(): void {
    if (
      this.width === null ||
      this.height === null ||
      this.width <= 0 ||
      this.height <= 0
    ) {
      return;
    }

    this.resizeRequested.emit({
      width: this.width,
      height: this.height,
      maintainAspectRatio: this.maintainAspectRatio
    });
  }
}