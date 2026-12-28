import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DialogService } from '../../services/dialog.service';
import { DialogHost } from './dialog-host';

describe('DialogHost', () => {
  const setup = async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(DialogHost);
    const dialogs = TestBed.inject(DialogService);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const click = async (selector: string) => {
      element.querySelector<HTMLButtonElement>(selector)!.click();
      await fixture.whenStable();
    };
    return { fixture, element, dialogs, click };
  };

  it('affiche les messages un par un, sans doublon', async () => {
    const { fixture, element, dialogs, click } = await setup();
    dialogs.danger('Serveur injoignable.');
    dialogs.danger('Serveur injoignable.');
    dialogs.success('Enregistré.');
    await fixture.whenStable();

    expect(element.textContent).toContain('Serveur injoignable.');
    expect(element.textContent).not.toContain('Enregistré.');
    await click('.action');
    expect(element.textContent).toContain('Enregistré.');
    await click('.action');
    expect(element.querySelector('dialog')).toBeNull();
  });

  it('répond non à une confirmation annulée', async () => {
    const { fixture, dialogs, click } = await setup();
    const answer = dialogs.confirm('Supprimer ?');
    await fixture.whenStable();
    await click('.cancel');

    expect(await answer).toBe(false);
  });

  it('exige une saisie avant de valider', async () => {
    const { fixture, element, dialogs, click } = await setup();
    const answer = dialogs.prompt('Refuser ?', 'Motif');
    await fixture.whenStable();
    expect(element.querySelector<HTMLButtonElement>('.action')!.disabled).toBe(true);

    const input = element.querySelector('textarea')!;
    input.value = '  Dossier incomplet  ';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    await click('.action');

    expect(await answer).toBe('Dossier incomplet');
  });
});
