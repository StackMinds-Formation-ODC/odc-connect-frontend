/** Réponse paginée de l'API (`PageResponseDTO`). */
export interface PageResponse<T> {
  content: T[];
  /** Numéro de page, à partir de 0. */
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
