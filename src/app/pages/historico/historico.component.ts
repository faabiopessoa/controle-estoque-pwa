import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { from, Subscription } from 'rxjs';
import { LucideAngularModule, History, PackagePlus, ArrowUpCircle, Settings2, Search, Filter } from 'lucide-angular';
import { MovementsService } from '../../services/movements.service';
import { BranchContextService } from '../../services/branch-context.service';
import { FormsModule } from '@angular/forms';
import { FilterDropdownComponent, DropdownOption } from '../../components/filter-dropdown/filter-dropdown.component';

type Row = any;

type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

@Component({
  selector: 'app-historico',
  imports: [CommonModule, LucideAngularModule, FormsModule, FilterDropdownComponent],
  templateUrl: './historico.component.html',
  styleUrl: './historico.component.scss'
})
export class HistoricoComponent implements OnInit, OnDestroy {
  readonly History = History;
  readonly IconIn = PackagePlus;
  readonly IconOut = ArrowUpCircle;
  readonly IconAdjust = Settings2;
  readonly Search = Search;

  private branchSub?: Subscription;

  loading = true;
  errorMsg = '';
  rows: Row[] = [];
  dateModalOpen = false;

  filters = {
    q: '',
    category: 'all',
    user: 'all',
    preset: 'all' as DatePreset,
    from: '',
    to: '',
  };

  constructor (private movements: MovementsService, private branchCtx: BranchContextService) {}

  get categoryDropdown(): DropdownOption[] {
    return this.categoryOptions.map(c => ({
      value: c,
      label: c === 'all' ? 'Todas' : c
    }));
  }
  
  get userDropdown(): DropdownOption[] {
    return this.userOptions.map(u => ({
      value: u,
      label: u === 'all' ? 'Todos' : u
    }));
  }
  
  get presetDropdown(): DropdownOption[] {
    return [
      { value: 'all', label: 'Tudo' },
      { value: 'today', label: 'Hoje' },
      { value: '7d', label: 'Últimos 7 dias' },
      { value: '30d', label: 'Últimos 30 dias' },
      { value: 'custom', label: 'Personalizado' },
    ];
  }

  get categoryOptions(): string[] {
    const set = new Set<string>();
    for (const r of this.rows) {
      const c = r.product?.category;
      if (c) set.add(c);
    }
    return['all', ...Array.from(set).sort()];
  }

  get userOptions(): string [] {
    const set = new Set<string>();
    for (const r of this.rows) {
      if (r.created_by_name) set.add(r.created_by_name);
    }
    return ['all', ...Array.from(set).sort()];
  }

  get filteredRows() {
    const q = this.filters.q.trim().toLowerCase();
    const cat = this.filters.category;
    const user = this.filters.user;

    const { fromTs, toTs } = this.computeRange();

    return this.rows.filter((r: any) => {
      const hay = `${r.product?.name ?? ''} ${r.note ?? ''}`.toLowerCase();
      const okSearch = !q || hay.includes(q);

      const okCat = cat === 'all' || (r.product?.category ?? '') === cat;

      const okUser = user === 'all' || (r.created_by_name ?? '') === user;

      const t = new Date(r.created_at).getTime();
      const okDate = t >= fromTs && t <= toTs;

      return okSearch && okCat && okUser && okDate;
    });
  }

  get rangeLabel(): string {
    if (this.filters.preset !== 'custom' || !this.filters.from || !this.filters.to) return '';
    return `Exibindo resultados de ${this.formatBR(this.filters.from)} até ${this.formatBR(this.filters.to)}`;
  }

  private computeRange() {
    const now = new Date();
    let fromTs = 0;
    let toTs = Number.POSITIVE_INFINITY;

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const endNow = now.getTime();

    if (this.filters.preset === 'today') {
      fromTs = startOfToday;
      toTs = endNow;
    } else if (this.filters.preset === '7d') {
      fromTs = endNow - 7 * 24 * 60 * 60 * 1000;
      toTs = endNow;
    } else if (this.filters.preset === '30d') {
      fromTs = endNow - 30 * 24 * 60 * 60 * 1000;
      toTs = endNow;
    } else if (this.filters.preset === 'custom') {
      if (this.filters.from) {
        fromTs = new Date(this.filters.from + 'T00:00:00').getTime();
      }
      if (this.filters.to) {
        toTs = new Date(this.filters.to + 'T23:59:59').getTime();
      }
    }

    return { fromTs, toTs };
  }

  private todayISO() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mm}-${dd}`;
  }

  private formatBR(iso: string) {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  ngOnInit() {
      this.branchSub = this.branchCtx.activeBranch$.subscribe(() => {
        this.load();
      });
  }

  ngOnDestroy() {
      this.branchSub?.unsubscribe();
  }

  async load() {
    this.loading = true;
    this.errorMsg = '';
    try {
      this.rows = await this.movements.listRecent(200);
    } catch (e: any) {
      this.rows = [];
      this.errorMsg = e?.message ?? 'Erro ao carregar histórico';
    } finally {
      this.loading = false;
    }
  }

  getTypeLabel(t: string) {
    if (t === 'in') return 'Entrada';
    if (t === 'out') return 'Saída';
    return 'Ajuste';
  }

  getIcon(t: string) {
    if (t === 'in') return this.IconIn;
    if (t === 'out') return this.IconOut;
    return this.IconAdjust;
  }

  setCategory(v: string) {
    this.filters.category = v;
  }

  setUser(v: string) {
    this.filters.user = v; 
  }

  setPreset(v: string) {
    this.filters.preset = v as DatePreset;

    if (this.filters.preset === 'custom') {
      if (!this.filters.from) this.filters.from = this.todayISO();
      if (!this.filters.to) this.filters.to = this.todayISO();
      this.dateModalOpen = true;
      document.body.style.overflow = 'hidden';
      return;
    }

    this.dateModalOpen = false;
    document.body.style.overflow = '';
    this.filters.from = '';
    this.filters.to = '';
  }

  closeDateModal() {
    this.dateModalOpen = false;
    document.body.style.overflow = '';
    // if (this.filters.preset === 'custom') this.filters.preset = 'all';
  }

  applyCustomRange() {
    if (!this.filters.from || !this.filters.to) return;

    if (this.filters.from > this.filters.to) {
      const tmp = this.filters.from;
      this.filters.from = this.filters.to;
      this.filters.to = tmp;
    }

    this.closeDateModal();
  }
}
