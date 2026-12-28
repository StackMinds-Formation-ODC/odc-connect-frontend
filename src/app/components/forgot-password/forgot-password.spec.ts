import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ForgotPassword } from './forgot-password';

describe('ForgotPassword', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ForgotPassword);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
