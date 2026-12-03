import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Board } from '../models/board.model';

/** A board before it is saved. The server assigns the id. */
export type NewBoard = Omit<Board, 'id'>;

/**
 * Every HTTP call for boards, in one place (REST resource: /boards).
 * Tasks live inside their board, so task changes are saved by updating the board.
 */
@Injectable({ providedIn: 'root' })
export class BoardApiService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/boards`;

  /** GET /boards */
  getAll(): Observable<Board[]> {
    return this.http.get<Board[]>(this.url);
  }

  /** POST /boards: returns the saved board, with its new id. */
  create(board: NewBoard): Observable<Board> {
    return this.http.post<Board>(this.url, board);
  }

  /** PUT /boards/:id: replaces the whole board. */
  update(board: Board): Observable<Board> {
    return this.http.put<Board>(`${this.url}/${board.id}`, board);
  }

  /** DELETE /boards/:id */
  delete(boardId: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${boardId}`);
  }
}
