import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from '../../services/api';
import { DialogService } from '../../services/dialog.service';
import { AdminCompanies } from './admin-companies';

const company = (id: number, status: string) => ({
  id,
  companyName: `Demo ${id}`,
  email: `demo${id}@example.invalid`,
  phone: '20000001',
  status,
  mustChangePassword: true,
  createdAt: '2026-09-04T09:00:00',
});

describe('AdminCompanies', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  it('propose Détail avec Révoquer ou Rétablir, et révoque après confirmation', async () => {
    const dialog = TestBed.inject(DialogService);
    vi.spyOn(dialog, 'confirm').mockResolvedValue(true);
    vi.spyOn(dialog, 'success').mockImplementation((() => undefined) as never);
    const fixture = TestBed.createComponent(AdminCompanies);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne((request) => request.url === `${API_URL}/recruiters`)
      .flush({
        content: [company(1, 'APPROVED'), company(2, 'SUSPENDED')],
        page: 0,
        size: 20,
        totalElements: 2,
        totalPages: 1,
      });
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const buttons = () =>
      Array.from(page.querySelectorAll('.action-buttons button'), (e) => e.textContent?.trim());
    expect(buttons()).toEqual(['Détail', 'Révoquer', 'Détail', 'Rétablir']);

    page.querySelector<HTMLButtonElement>('.revoke-btn')!.click();
    await fixture.whenStable();
    const request = http.expectOne(`${API_URL}/admins/users/1/status`);
    expect(request.request.body).toEqual({ status: 'SUSPENDED' });
    request.flush({});
    fixture.detectChanges();
    expect(buttons()).toEqual(['Détail', 'Rétablir', 'Détail', 'Rétablir']);
  });
});
