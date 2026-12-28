import { TestBed } from '@angular/core/testing';
import { CompanyModal } from './company-modal';

describe('CompanyModal', () => {
  it('affiche l’entreprise et signale un accès révoqué', () => {
    const fixture = TestBed.createComponent(CompanyModal);
    fixture.componentRef.setInput('company', {
      id: 1,
      companyName: 'Demo',
      email: 'demo@example.invalid',
      phone: '20000001',
      sector: null,
      website: null,
      status: 'SUSPENDED',
      mustChangePassword: true,
      createdAt: '2026-09-04T09:00:00',
    });
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Demo');
    expect(text).toContain('Accès révoqué');
    expect(text).toContain('04/09/2026');
  });
});
