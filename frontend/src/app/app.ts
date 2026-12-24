import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AppBootstrapService } from './app-bootstrap.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly bootstrap = inject(AppBootstrapService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    // Leave the original URL untouched when initialization fails.
    if (this.bootstrap.state() === 'ready') this.router.initialNavigation();
  }

  protected reload(): void {
    window.location.reload();
  }
}
