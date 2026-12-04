import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthService, User } from '../services/auth.service';
import { apiHeadersInterceptor } from './api-headers.interceptor';

describe('apiHeadersInterceptor', () => {
  const user = signal<User | null>(null);
  let http: HttpClient;
  let controller: HttpTestingController;

  beforeEach(() => {
    user.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiHeadersInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { user } },
      ],
    });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controller.verify());

  /** Sends a GET and returns the headers the server would receive. */
  function headersFor(url: string) {
    http.get(url).subscribe();
    const req = controller.expectOne(url);
    req.flush({});
    return req.request.headers;
  }

  it('asks our API for JSON and names the user, URL-encoded', () => {
    user.set({ name: 'Zoë' });

    const headers = headersFor(`${environment.apiUrl}/boards`);

    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.get('X-User')).toBe('Zo%C3%AB');
  });

  it('leaves out X-User when no one is logged in', () => {
    const headers = headersFor(`${environment.apiUrl}/boards`);

    expect(headers.get('Accept')).toBe('application/json');
    expect(headers.has('X-User')).toBe(false);
  });

  it('leaves requests to other servers untouched', () => {
    user.set({ name: 'Ana' });

    const headers = headersFor('https://example.com/data');

    expect(headers.keys()).toEqual([]);
  });
});
