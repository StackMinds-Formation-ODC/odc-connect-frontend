import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { RecoveryOtp } from './recovery-otp';

describe('RecoveryOtp', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(RecoveryOtp);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
