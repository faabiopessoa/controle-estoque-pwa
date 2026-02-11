import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SupabaseService } from '../../services/supabase.service';
import { LucideAngularModule, UserIcon, LockIcon, LogInIcon, AlertCircleIcon } from 'lucide-angular';
import { CommonModule } from '@angular/common';
import { SessionContextService } from '../../services/session-context.service';

@Component({
  selector: 'app-login',
  imports: [LucideAngularModule, FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})

export class LoginComponent {
  readonly UserIcon = UserIcon;
  readonly LockIcon = LockIcon;
  readonly LogInIcon = LogInIcon;
  readonly AlertIcon = AlertCircleIcon;

  username = '';
  password = '';

  loading = false;
  errorMsg = '';

  constructor(
    private supabase: SupabaseService,
    private router: Router,
    private sessionContext: SessionContextService,
  ) {}

  async login(): Promise<void> {
    this.errorMsg = '';
    this.loading = true;

    try {
      const { data, error } = await this.supabase.signIn(this.username.trim(), this.password);

      if (error || !data?.session) {
        this.errorMsg = 'Usuário ou senha inválidos';

        setTimeout(() => {
          this.errorMsg = '';
        }, 5000);

        return;
      }

      await this.sessionContext.load();

      await this.router.navigateByUrl('/dashboard');
    } catch {
      this.errorMsg = 'Falha ao entrar. Tente novamente.';
    } finally {
      this.loading = false;
    }

  }

}
