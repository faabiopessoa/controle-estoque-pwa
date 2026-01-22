import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SessionContextService } from './services/session-context.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  constructor(private sessionContext: SessionContextService) {}

  async ngOnInit() {
      await this.sessionContext.load().catch(() => {});
  }
}
