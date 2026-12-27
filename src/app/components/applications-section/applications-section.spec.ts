import { TestBed } from '@angular/core/testing';
import { ApplicationsSection } from './applications-section';

describe('ApplicationsSection', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(ApplicationsSection);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
