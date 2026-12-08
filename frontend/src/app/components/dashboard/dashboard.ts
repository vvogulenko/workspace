import { Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  host: { class: 'dashboard' },
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  protected readonly metrics = ['Active projects', 'My tasks', 'Overdue', 'Completed'];
}
