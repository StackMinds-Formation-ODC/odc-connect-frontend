import { TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

describe('Pagination', () => {
  it('reste affichée sur une seule page et demande la page suivante', () => {
    const fixture = TestBed.createComponent(Pagination);
    fixture.componentRef.setInput('page', 1);
    fixture.componentRef.setInput('totalPages', 1);
    fixture.componentRef.setInput('label', 'Pages');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = Array.from(element.querySelectorAll('button'), (b) => b.disabled);
    expect(buttons).toEqual([true, true]);

    const asked: number[] = [];
    fixture.componentInstance.pageChange.subscribe((page) => asked.push(page));
    fixture.componentRef.setInput('totalPages', 3);
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.next-page')!.click();
    expect(element.querySelector<HTMLButtonElement>('.previous-page')!.disabled).toBe(true);
    expect(asked).toEqual([2]);
  });
});
