import { Component, OnInit, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ToastContainerComponent } from './components/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly pageTitle = signal('Control Dashboard');
  readonly pageSubtitle = signal('Real-time reservation statistics & booking status summary');

  ngOnInit(): void {
    this.syncRouteMetadata();
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.syncRouteMetadata();
      this.sidebarOpen.set(false);
    });
  }

  private syncRouteMetadata(): void {
    let route = this.router.routerState.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const data = route.snapshot.data;
    if (data['title']) this.pageTitle.set(data['title']);
    if (data['subtitle']) this.pageSubtitle.set(data['subtitle']);
  }
}
