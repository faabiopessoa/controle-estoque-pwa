import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SupabaseService } from './supabase.service';

export type Role = 'owner' | 'admin' | 'user';

export interface Branch {
  id: string;
  name: string;
}

export interface SessionContext {
  userId: string;
  email: string;
  role: Role;
  branches: Branch[];
}

@Injectable({
  providedIn: 'root'
})
export class SessionContextService {
  private _ctx$ = new BehaviorSubject<SessionContext | null>(null);
  readonly ctx$ = this._ctx$.asObservable();

  get ctx(): SessionContext | null {
    return this._ctx$.value;
  }

  constructor(private supabase: SupabaseService) { }

  // Carregar role + branches do usuario logado e guardar em mem.
  async load(): Promise<SessionContext | null> {
    const { data: sessionData, error: sessionError } = await this.supabase.getSession();
    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;
    if (!user?.id || !user.email) {
      this._ctx$.next(null);
      return null;
    }

    // 1 role (profiles)
    const { data: profile, error: profileError } = await this.supabase
      .client
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError) throw profileError;

    const role = (profile?.role as Role) ?? 'user';

    // 2 branches permitidas 
    const { data: rows, error: branchesError } =  await this.supabase
      .client
      .from('user_branches')
      .select('branch:branches(id,name)')
      .eq('user_id', user.id);

    if (branchesError) throw branchesError;

    const branches: Branch[] = (rows ?? []).map((r: any) => r.branch).filter(Boolean);

    const ctx: SessionContext = {
      userId: user.id,
      email: user.email,
      role,
      branches,
    };

    this._ctx$.next(ctx);
    return ctx;
  }

  clear() {
    this._ctx$.next(null);
  }

  canSwitchBranch(): boolean {
    const role = this._ctx$.value?.role;
    return role === 'owner' || role === 'admin';
  }
}
