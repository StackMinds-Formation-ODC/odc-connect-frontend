import { TestBed } from '@angular/core/testing';
import { ParticipantModal } from './participant-modal';

describe('ParticipantModal', () => {
  it('affiche le participant et signale un accès révoqué', () => {
    const fixture = TestBed.createComponent(ParticipantModal);
    fixture.componentRef.setInput('participant', {
      id: 1,
      firstName: 'Awa',
      lastName: 'Sana',
      phone: '70112233',
      date: '04/09/2026',
      status: 'suspended',
      email: 'awa@example.invalid',
      odcRegistrationNumber: null,
      job: null,
      city: null,
      bio: null,
      whatsappPhone: null,
      githubUrl: null,
      linkedinUrl: null,
      centerOfInterest: [],
      completion: 30,
    });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Awa Sana');
    expect(text).toContain('Accès révoqué');
  });
});
