import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompressionResult } from './compression-result';

describe('CompressionResult', () => {
  let component: CompressionResult;
  let fixture: ComponentFixture<CompressionResult>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompressionResult],
    }).compileComponents();

    fixture = TestBed.createComponent(CompressionResult);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
