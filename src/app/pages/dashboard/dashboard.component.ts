import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, AlertTriangle, Package, Layers, CircleSlash, ArrowRight, PackagePlus, ClipboardList, History } from 'lucide-angular';
import { BranchContextService } from '../../services/branch-context.service';
import { DashboardService, DashboardKPIs, RecentMovementRow } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly IconTitle = LayoutDashboard;
  readonly IconAlert = AlertTriangle;
  readonly IconProducts = Package;
  readonly IconCategories = Layers;
  readonly IconZero = CircleSlash;
  readonly IconGo = ArrowRight;
  readonly IconEntrada = PackagePlus;
  readonly IconInventario = ClipboardList;
  readonly IconHistorico = History;

  loading = true;
  errorMsg = '';

  kpis: DashboardKPIs | null = null;
  recent: RecentMovementRow[] = [];

  private sub?: Subscription;

  constructor(
    private branchCtx: BranchContextService,
    private dashboard: DashboardService,
    private router: Router
  ) {}

  ngOnInit() {
    this.sub = this.branchCtx.activeBranch$.subscribe((b) => {
      if (!b) return;
      this.load(b.id);
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  async load(branchId: string) {
    this.loading = true;
    this.errorMsg = '';

    try {
      const [kpis, recent] = await Promise.all([
        this.dashboard.getKPIs(branchId),
        this.dashboard.getRecentMovements(branchId, 5),
      ]);

      this.kpis = kpis;
      this.recent = recent;
    } catch (e: any) {
      this.kpis = null;
      this.recent = [];
      this.errorMsg = e?.message ?? 'Erro ao carregar dashboard';
    } finally {
      this.loading = false;
    }
  }

  go(path: string) {
    this.router.navigateByUrl(path);
  }

  goProductsFilter(kind: 'critical' | 'attention' | 'zero') {
    this.router.navigate(['/produtos'], { queryParams: { status: kind } });
  }

  getTypeLabel(t: string) {
    if (t === 'in') return 'Entrada';
    if (t === 'out') return 'Saída';
    return 'Ajuste';
  }

  formatMeta(r: RecentMovementRow) {
    return `${r.created_by_name} • ${new Date(r.created_at).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).replace(',', '')}`;
  }
}
