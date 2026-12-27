import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Register } from './register';

describe('Register', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(Register);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
