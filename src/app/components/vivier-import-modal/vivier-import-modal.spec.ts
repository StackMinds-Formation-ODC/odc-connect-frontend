import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { VivierImportModal } from './vivier-import-modal';

describe('VivierImportModal', () => {
  it('envoie le fichier choisi et affiche le bilan', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(VivierImportModal);
    const imported = vi.fn();
    fixture.componentInstance.imported.subscribe(imported);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const send = element.querySelector<HTMLButtonElement>('.send')!;
    expect(send.disabled).toBe(true);

    const input = element.querySelector<HTMLInputElement>('input[type="file"]')!;
    const file = new File(['x'], 'vivier.xlsx');
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    send.click();

    const request = TestBed.inject(HttpTestingController).expectOne(`${API_URL}/vivier/import`);
    expect((request.request.body as FormData).get('file')).toBeInstanceOf(File);
    request.flush({
      added: 3,
      alreadyPresent: 1,
      rejectedCount: 1,
      rejected: [{ row: 5, value: '1234' }],
      total: 1003,
    });
    fixture.detectChanges();

    const report = element.querySelector('.report')!.textContent;
    expect(report).toContain('Numéros ajoutés : 3.');
    expect(report).toContain('Déjà présents, ignorés : 1.');
    expect(report).toContain('Ligne 5 : « 1234 »');
    expect(imported).toHaveBeenCalledOnce();
  });
});
