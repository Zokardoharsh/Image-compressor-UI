import { Component, Input } from '@angular/core';
import { ResizeResponse } from '../../services/image-compressor';

@Component({
  selector: 'app-compression-result',
  imports: [],
  templateUrl: './compression-result.html',
  styleUrl: './compression-result.css'
})
export class CompressionResult {

  @Input()
  result: ResizeResponse | null = null;
}