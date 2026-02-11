import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SessionContextService } from './services/session-context.service';
import { SupabaseService } from './services/supabase.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  constructor(private sessionContext: SessionContextService,private supabaseService: SupabaseService) {}

  async ngOnInit() {
      await this.sessionContext.load().catch(() => {});

      this.supabaseService.onAuthChange(async (event) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          await this.sessionContext.load().catch(() => {});
        }
        if (event === 'SIGNED_OUT') {
          this.sessionContext.clear();
        }
      })
  }
}
