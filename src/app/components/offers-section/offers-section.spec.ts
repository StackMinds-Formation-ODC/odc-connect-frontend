import { TestBed } from '@angular/core/testing';
import { OffersSection } from './offers-section';

describe('OffersSection', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(OffersSection);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
