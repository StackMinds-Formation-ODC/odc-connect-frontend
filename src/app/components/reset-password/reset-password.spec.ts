import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { ResetPassword } from './reset-password';

describe('ResetPassword', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ResetPassword);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
