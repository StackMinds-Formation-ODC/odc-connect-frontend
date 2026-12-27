import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ParticipantDashboard } from './participant-dashboard';

describe('ParticipantDashboard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ParticipantDashboard);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
