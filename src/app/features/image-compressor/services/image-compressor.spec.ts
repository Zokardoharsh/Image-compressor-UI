import { TestBed } from '@angular/core/testing';

import { ImageCompressor } from './image-compressor';

describe('ImageCompressor', () => {
  let service: ImageCompressor;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ImageCompressor);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
