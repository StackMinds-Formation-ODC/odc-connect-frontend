import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

describe('Home', () => {
  it('invite à créer un compte et affiche les contacts', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;

    expect(page.querySelector('.home-hero a[href="/inscription"]')).toBeTruthy();
    expect(page.querySelector('#contact a[href^="mailto:"]')).toBeTruthy();
  });
});
