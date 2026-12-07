import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import Login from './login';

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let element: HTMLElement;
  let navigateByUrl: jest.SpyInstance;

  const auth = { login: jest.fn() };

  async function render(returnUrl?: string): Promise<void> {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    navigateByUrl = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(Login);
    element = fixture.nativeElement;
    if (returnUrl) fixture.componentRef.setInput('returnUrl', returnUrl);
    await fixture.whenStable();
  }

  async function logIn(name: string): Promise<void> {
    const input = element.querySelector('#login-name') as HTMLInputElement;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    (element.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();
  }

  beforeEach(() => jest.clearAllMocks());

  it('blocks a name of only spaces, and says why', async () => {
    await render();

    await logIn('   ');

    expect(element.querySelector('.error')?.textContent).toBe("Can't be empty");
    expect(auth.login).not.toHaveBeenCalled();
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('logs in and returns to the page the user was sent away from', async () => {
    await render('/boards/b2');

    await logIn('Ada');

    expect(auth.login).toHaveBeenCalledWith('Ada');
    expect(navigateByUrl).toHaveBeenCalledWith('/boards/b2');
  });

  it('goes to the boards when there is no page to return to', async () => {
    await render();

    await logIn('Ada');

    expect(navigateByUrl).toHaveBeenCalledWith('/boards');
  });
});
