import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

interface Visual {
  heading: string;
  text: string;
  points?: string[];
  /** Habillage propre à un espace. */
  theme?: 'company';
}

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css',
  encapsulation: ViewEncapsulation.None,
})
export class AuthLayout {
  private readonly route = inject(ActivatedRoute);
  protected readonly visual = signal<Visual>(this.read());

  constructor() {
    inject(Router)
      .events.pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.visual.set(this.read()));
  }

  private read(): Visual {
    return (this.route.snapshot.firstChild?.data ?? { heading: '', text: '' }) as Visual;
  }
}
