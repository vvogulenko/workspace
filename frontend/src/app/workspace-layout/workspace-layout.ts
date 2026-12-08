import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-workspace-layout',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './workspace-layout.html',
  styleUrl: './workspace-layout.scss',
})
export class WorkspaceLayout {
  protected readonly collapsed = signal(false);
  protected readonly upcomingSections = [
    { label: 'Projects', icon: 'projects' },
    { label: 'Tasks', icon: 'tasks' },
    { label: 'Clients', icon: 'clients' },
    { label: 'Settings', icon: 'settings' },
  ];

  protected toggleSidebar(): void {
    this.collapsed.update((collapsed) => !collapsed);
  }
}
