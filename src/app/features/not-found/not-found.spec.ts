import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFound } from './not-found';

describe('NotFound', () => {
  beforeEach(() => localStorage.removeItem('tech-store-preferred-language'));
  afterEach(() => localStorage.removeItem('tech-store-preferred-language'));
  it('shows a link to the catalog', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NotFound);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page not found');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toBe('/catalog');
  });
});
