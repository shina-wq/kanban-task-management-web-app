import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { apiErrorInterceptor } from './api-error.interceptor';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  /** Sends a request, makes it fail with `status`, and returns the error the caller gets. */
  function failWith(status: number): unknown {
    let error: unknown;
    http.get('/api/boards').subscribe({ error: (e) => (error = e) });

    const req = controller.expectOne('/api/boards');
    if (status === 0) {
      req.error(new ProgressEvent('error')); // No response at all, e.g. offline.
    } else {
      req.flush('', { status, statusText: 'Error' });
    }
    return error;
  }

  it.each([
    [0, "Can't reach the server. Check your connection."],
    [404, 'That item no longer exists on the server.'],
    [500, 'The server had a problem. Please try again.'],
    [503, 'The server had a problem. Please try again.'],
    [400, 'Something went wrong. Please try again.'],
  ])('turns status %i into "%s"', (status, message) => {
    const error = failWith(status);

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe(message);
  });

  it('lets successful responses through unchanged', () => {
    let body: unknown;
    http.get('/api/boards').subscribe((value) => (body = value));

    controller.expectOne('/api/boards').flush([{ id: '1' }]);

    expect(body).toEqual([{ id: '1' }]);
  });
});
