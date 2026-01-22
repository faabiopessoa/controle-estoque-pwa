import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { SessionContextService, Branch } from './session-context.service';

const LS_KEY = 'kk_active_branch_id';

@Injectable({
  providedIn: 'root'
})
export class BranchContextService {
  private _activeBranch$ = new BehaviorSubject<Branch | null>(null);
  readonly activeBranch$ = this._activeBranch$.asObservable();

  get activeBranch(): Branch | null {
    return this._activeBranch$.value;
  }

  constructor( private sessionCtx: SessionContextService ) { }

  // Inicializa a unidade ativa com base nas branches permitidas e na role

  init(): void {
    const ctx = this.sessionCtx.ctx;
    if (!ctx || !ctx.branches?.length) {
      this.clear();
      return;
    }

    const canSwitch = this.sessionCtx.canSwitchBranch();
    const savedId = localStorage.getItem(LS_KEY);

    // USER: unidade fixa
    if (!canSwitch) {
      const fixed = ctx.branches[0];
      this.setActiveBranch(fixed, false);
      return;
    }

    let branchToActivate: Branch | undefined;

    if (savedId) {
      branchToActivate = ctx.branches.find(b => b.id === savedId);
    }

    this.setActiveBranch(branchToActivate ?? ctx.branches[0], true);
  }

  setActiveBranch(branch: Branch, persist = true): void {
    this._activeBranch$.next(branch);
    if (persist) {
      localStorage.setItem(LS_KEY, branch.id);
    }
  }

  clear(): void {
    this._activeBranch$.next(null);
    localStorage.removeItem(LS_KEY);
  }
}
