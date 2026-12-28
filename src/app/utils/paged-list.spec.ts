import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { PagedList } from './paged-list';

const page = (content: number[], page: number, totalPages: number) => ({
  content,
  page,
  size: 20,
  totalElements: content.length,
  totalPages,
});

describe('PagedList', () => {
  it('affiche la page demandée, numérotée à partir de 1', () => {
    const list = TestBed.runInInjectionContext(
      () => new PagedList<number>((asked) => of(page([asked], asked - 1, 3))),
    );
    list.goTo(2);
    expect(list.items()).toEqual([2]);
    expect(list.page()).toBe(2);
    expect(list.totalPages()).toBe(3);
  });

  it('recule quand la page demandée n’existe plus', () => {
    const list = TestBed.runInInjectionContext(
      () =>
        new PagedList<number>((asked) => of(asked > 1 ? page([], asked - 1, 1) : page([7], 0, 1))),
    );
    list.goTo(2);
    expect(list.page()).toBe(1);
    expect(list.items()).toEqual([7]);
  });
});
