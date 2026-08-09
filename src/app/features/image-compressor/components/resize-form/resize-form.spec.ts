import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResizeForm } from './resize-form';

describe('ResizeForm', () => {
  let component: ResizeForm;
  let fixture: ComponentFixture<ResizeForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResizeForm],
    }).compileComponents();

    fixture = TestBed.createComponent(ResizeForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
