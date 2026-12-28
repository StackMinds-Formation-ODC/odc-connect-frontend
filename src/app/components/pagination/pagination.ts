import { Component, input, output } from '@angular/core';

/** Boutons de page des listes ; affichés même quand tout tient sur une page. */
@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  styleUrl: './pagination.css',
})
export class Pagination {
  /** Page affichée, à partir de 1. */
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly label = input.required<string>();
  readonly pageChange = output<number>();
}
