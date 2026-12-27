import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { VerifyOtp } from './verify-otp';

describe('VerifyOtp', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(VerifyOtp);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
