import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { makeBoard } from '../../../testing/test-data';
import { Board } from '../models/board.model';
import { BoardApiService } from './board-api.service';

const URL = `${environment.apiUrl}/boards`;

describe('BoardApiService', () => {
  let api: BoardApiService;
  // Catches the requests instead of sending them, so tests can check and answer them.
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(BoardApiService);
    http = TestBed.inject(HttpTestingController);
  });

  // Fails the test if a request was sent that the test didn't expect.
  afterEach(() => http.verify());

  it('getAll() sends GET /boards and returns the boards', () => {
    const boards = [makeBoard({ id: '1' }), makeBoard({ id: '2' })];
    let result: Board[] | undefined;

    api.getAll().subscribe((value) => (result = value));
    const req = http.expectOne(URL);
    req.flush(boards);

    expect(req.request.method).toBe('GET');
    expect(result).toEqual(boards);
  });

  it('create() sends POST /boards with the new board and returns the saved one', () => {
    const newBoard = { name: 'Roadmap', columns: [] };
    let result: Board | undefined;

    api.create(newBoard).subscribe((value) => (result = value));
    const req = http.expectOne({ method: 'POST', url: URL });
    req.flush({ id: '42', ...newBoard });

    expect(req.request.body).toEqual(newBoard);
    expect(result).toEqual({ id: '42', name: 'Roadmap', columns: [] });
  });

  it('update() sends PUT /boards/:id with the whole board', () => {
    const board = makeBoard({ id: '7', name: 'Renamed' });

    api.update(board).subscribe();
    const req = http.expectOne({ method: 'PUT', url: `${URL}/7` });
    req.flush(board);

    expect(req.request.body).toEqual(board);
  });

  it('delete() sends DELETE /boards/:id', () => {
    let completed = false;

    api.delete('7').subscribe({ complete: () => (completed = true) });
    http.expectOne({ method: 'DELETE', url: `${URL}/7` }).flush(null);

    expect(completed).toBe(true);
  });

  it('passes a failed request on as an error', () => {
    let status: number | undefined;

    api.getAll().subscribe({ error: (error) => (status = error.status) });
    http.expectOne(URL).flush('Not found', { status: 404, statusText: 'Not Found' });

    expect(status).toBe(404);
  });
});
