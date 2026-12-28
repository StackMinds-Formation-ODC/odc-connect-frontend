import { TestBed } from '@angular/core/testing';
import { ApplicationModal } from './application-modal';

describe('ApplicationModal', () => {
  it('affiche la candidature et signale l’absence de lettre', () => {
    const fixture = TestBed.createComponent(ApplicationModal);
    fixture.componentRef.setInput('application', {
      id: 1,
      participantName: 'Awa Sana',
      phone: '70112233',
      email: 'awa@example.invalid',
      offerTitle: 'Développeur',
      offerType: 'CDI',
      companyName: 'Demo',
      appliedAt: '2026-09-04T09:00:00',
      status: 'SHORTLISTED',
      coverLetter: null,
    });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Awa Sana');
    expect(text).toContain('Présélectionnée');
    expect(text).toContain('Aucune lettre jointe');
  });
});
