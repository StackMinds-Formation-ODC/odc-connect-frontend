import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { AuthLayout } from './auth-layout';

describe('AuthLayout', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AuthLayout);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
