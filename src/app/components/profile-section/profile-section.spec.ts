import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ProfileSection } from './profile-section';

describe('ProfileSection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ProfileSection);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
