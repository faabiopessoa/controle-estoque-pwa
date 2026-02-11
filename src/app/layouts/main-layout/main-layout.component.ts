import { Component } from '@angular/core';
import { RouterOutlet, RouterLinkActive, RouterLink, Router, NavigationEnd } from '@angular/router';
import { LucideAngularModule, X, Menu, LogOut, LayoutDashboard, PackagePlus, ClipboardList, Package, History, BellRing } from 'lucide-angular';
import { NgIf } from '@angular/common';
import { filter } from 'rxjs';
import { BranchSelectorComponent } from '../../components/branch-selector/branch-selector.component';
import { SessionContextService, Branch } from '../../services/session-context.service';
import { BranchContextService } from '../../services/branch-context.service';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLinkActive, RouterLink, LucideAngularModule, NgIf, BranchSelectorComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  readonly X = X;
  readonly Menu = Menu;
  readonly Logout = LogOut;
  readonly Dashboard = LayoutDashboard;
  readonly PackagePlus = PackagePlus;
  readonly Package = Package;
  readonly Clipboard = ClipboardList;
  readonly History = History;
  readonly Bell = BellRing;
  
  sidebarOpen = false;

  pageTitle = 'Dashboard';
  pageSubtitle = 'Visão geral do estoque';

  constructor(
    private router: Router,
    private sessionContext: SessionContextService, 
    private branchContext: BranchContextService,
    private supabaseService: SupabaseService
  )  {
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => this.setTitleByRoute(this.router.url));

    this.setTitleByRoute(this.router.url);

    this.sessionContext.ctx$.subscribe(ctx => {
      if (ctx) this.branchContext.init();
      else this.branchContext.clear();
    });
  }

  get canSwitchBranch(): boolean {
    return this.sessionContext.canSwitchBranch();
  }

  get branches(): Branch[] {
    return this.sessionContext.ctx?.branches ?? [];
  }

  get activeBranchId(): string | null {
    return this.branchContext.activeBranch?.id ?? null;
  }

  onBranchChange(branchId: string) {
    const b = this.branches.find(x => x.id === branchId);
    if (!b) return;
    this.branchContext.setActiveBranch(b, true);
  }

  openSidebar(){
    this.sidebarOpen = true;
  }

  closeSidebar() {
    this.sidebarOpen = false;
  }

  onNavClick() {
    if (window.innerWidth <= 1024) this.sidebarOpen = false;
  }

  async logout() {
    await this.supabaseService.signOut();
    this.sessionContext.clear();
    await this.router.navigateByUrl('/login');
  }

  private setTitleByRoute(url: string) {
    if (url.includes('/dashboard')) {
      this.pageTitle = 'Dashboard';
      this.pageSubtitle = 'Visão geral do estoque';
      return;
    }
    if (url.includes('/entrada')) {
      this.pageTitle = 'Entrada';
      this.pageSubtitle = 'Registrar mercadorias';
      return;
    }
    if (url.includes('/inventario')) {
      this.pageTitle = 'Inventário';
      this.pageSubtitle = 'Contagem e ajustes';
      return;
    }
    if (url.includes('/produtos')) {
      this.pageTitle = 'Produtos';
      this.pageSubtitle = 'Cadastro e organização';
      return;
    }
    if (url.includes('/historico')) {
      this.pageTitle = 'Histórico';
      this.pageSubtitle = 'Movimentações e auditoria';
      return;
    }
    if (url.includes('/alertas')) {
      this.pageTitle = 'Alertas';
      this.pageSubtitle = 'Críticos e atenção';
      return;
    }

    this.pageTitle = 'Controle de Estoque';
    this.pageSubtitle = '';
  }
}
