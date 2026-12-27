import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ParticipantHome } from './participant-home';

describe('ParticipantHome', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ParticipantHome);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
