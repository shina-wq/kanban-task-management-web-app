import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BoardSearch } from './board-search';

@Component({ template: '' })
class BoardPage {}

/** Uses the real router, so each test checks the URL the search box leaves behind. */
describe('BoardSearch', () => {
  let fixture: ComponentFixture<BoardSearch>;
  let element: HTMLElement;
  let router: Router;

  async function render(url: string): Promise<void> {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'boards/:boardId', component: BoardPage }])],
    });
    router = TestBed.inject(Router);
    await router.navigateByUrl(url);

    fixture = TestBed.createComponent(BoardSearch);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  function input(): HTMLInputElement {
    return element.querySelector('#task-search') as HTMLInputElement;
  }

  async function type(value: string): Promise<void> {
    input().value = value;
    input().dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('shows the search term from the URL', async () => {
    await render('/boards/b1?search=design');

    expect(input().value).toBe('design');
  });

  it('puts what is typed in the URL, without adding a history entry per letter', async () => {
    await render('/boards/b1');
    const navigate = jest.spyOn(router, 'navigate');

    await type('de');

    expect(router.url).toBe('/boards/b1?search=de');
    expect(navigate).toHaveBeenCalledWith([], expect.objectContaining({ replaceUrl: true }));
  });

  it('removes the search from the URL when only spaces are left', async () => {
    await render('/boards/b1?search=de');

    await type('   ');

    expect(router.url).toBe('/boards/b1');
  });

  it('clears the search with the Clear button', async () => {
    await render('/boards/b1?search=de');

    (element.querySelector('[aria-label="Clear search"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(router.url).toBe('/boards/b1');
    expect(input().value).toBe('');
  });
});
