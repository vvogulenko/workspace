import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Keeps the main landmark around whichever page the router activates. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
})
export class App {}
