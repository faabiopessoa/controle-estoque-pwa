import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService, Product } from '../../services/products.service';
import { MovementsService } from '../../services/movements.service';
import { LucideAngularModule, Beef, Utensils, Wine, Recycle, AlertTriangle, CheckCircle2, ClipboardList, ArrowLeftRight, Search, MinusCircle, PlusCircle, Package, CalendarRange } from 'lucide-angular';
import { BranchContextService } from '../../services/branch-context.service';
import { Subscription } from 'rxjs';

type CategoryKey = 'Proteínas' | 'Insumos' | 'Bebidas' | 'Descartáveis';
type Step = 'select-category' | 'count';

@Component({
  selector: 'app-inventario',
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.scss'
})
export class InventarioComponent implements OnInit, OnDestroy {
  readonly Utensils = Utensils;
  readonly Wine = Wine;
  readonly Recycle = Recycle;
  readonly Beef = Beef;
  readonly Alert = AlertTriangle;
  readonly Check = CheckCircle2;
  readonly Clipboard = ClipboardList;
  readonly ArrowLR = ArrowLeftRight;
  readonly Search = Search;
  readonly Minus = MinusCircle;
  readonly Plus = PlusCircle;
  readonly Package = Package;
  readonly Calendar = CalendarRange;

  errorMsg = '';
  okMsg = '';
  private timer?: ReturnType<typeof setTimeout>;

  loading = true;
  products: Product[] = [];

  step: Step = 'select-category';
  selectedCategory: CategoryKey | null = null;

  search = '';

  counted: Record<string, number | null> = {};
  savingAll = false;

  categories: { key: CategoryKey; label: string; icon: any }[] = [
    { key: 'Proteínas', label: 'Proteínas', icon: this.Beef },
    { key: 'Insumos', label: 'Insumos', icon: this.Utensils },
    { key: 'Bebidas', label: 'Bebidas', icon: this.Wine },
    { key: 'Descartáveis', label: 'Descartáveis', icon: this.Recycle }
  ];

  todayLabel = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  }).format(new Date());

  private branchSub?: Subscription;

  constructor(private productsService: ProductsService,private movementsService: MovementsService, private branchCtx: BranchContextService) {}

  async ngOnInit() {
    this.branchSub = this.branchCtx.activeBranch$.subscribe(() => {
      this.step = 'select-category';
      this.selectedCategory = null;
      this.search = '';
      this.counted = {};
      this.loadProducts();
    })

    await this.loadProducts();
  }

  ngOnDestroy() {
    this.branchSub?.unsubscribe();
  }

  private toast(type: 'error' | 'ok', msg: string) {
    if (this.timer) clearTimeout(this.timer);
    this.errorMsg = '';
    this.okMsg = '';

    if (type === 'error') this.errorMsg = msg;
    else this.okMsg = msg;

    this.timer = setTimeout(() => {
      this.errorMsg = '';
      this.okMsg = '';
    }, 3000);
  }

  async loadProducts() {
    this.loading = true;
    try {
      this.products = await this.productsService.listActive();
    } catch (e: any) {
      this.toast('error', e?.message ?? 'Erro ao carregar produtos');
    } finally {
      this.loading = false;
    }
  }

  selectCategory(cat: CategoryKey) {
    this.selectedCategory = cat;
    this.step = 'count';
    this.search = '';

    // Inicializar countend pra nao dar NaN em input
    const list = this.products.filter(p => (p.category ?? '') === cat);
    for (const p of list) {
      if (this.counted[p.id] === undefined) this.counted[p.id] = null;
    }
  }

  changeCategory() {
    this.selectedCategory = null;
    this.step = 'select-category';
    this.search = '';
  }

  get filteredProducts(): Product[] {
    if (!this.selectedCategory) return [];
    const q = this.search.trim().toLowerCase();

    return this.products.filter((p) => {
      const byCategory = (p.category ?? '') === this.selectedCategory;
      const bySearch = !q || (p.name ?? '').toLowerCase().includes(q);
      return byCategory && bySearch;
    });
  }

  get totalInCategory(): number {
    if (!this.selectedCategory) return 0;
    return this.products.filter(p => (p.category ?? '') === this.selectedCategory).length;
  }

  get countedCount(): number {
    if (!this.selectedCategory) return 0;
    const list = this.products.filter(p => (p.category ?? '') === this.selectedCategory);

    return list.reduce((acc, p) => {
      const v = this.counted[p.id];
      return acc + (v !== null && v !== undefined ? 1 : 0);
    }, 0);
  }

  get progressPct(): number {
    const total = this.totalInCategory;
    if (!total) return 0;
    return Math.round((this.countedCount / total) * 100);
  }

  diffLabel(p: Product): string {
    const v = this.counted[p.id];
    if (v === null || v === undefined) return '—';
    const diff = Number(v) - Number(p.current_stock ?? 0);
    if (diff === 0) return 'Sem ajuste';
    const sign = diff > 0 ? '+' : '';
    return `${sign}${diff}`;
  }

  dec(p: Product) {
    const cur = Number(this.counted[p.id] ?? 0);
    const next = Math.max(0, cur - 1);
    this.counted[p.id] = next;
  }

  inc(p: Product) {
    const cur = Number(this.counted[p.id] ?? 0);
    const next = cur + 1;
    this.counted[p.id] = next;
  }

  async finalizeInventory() {
    if (!this.selectedCategory) return;

    const list = this.products.filter(p => (p.category ?? '') === this.selectedCategory);

    const toSave = list.map(p => ({p, v: this.counted[p.id] })).filter(x => x.v !== null && x.v !== undefined);

    if (!toSave.length) {
      this.toast('error', 'Nenhum item contado ainda');
      return;
    }

    this.savingAll = true;

    try {
      for (const item of toSave) {
        const qty = Number(item.v);
        if (!Number.isFinite(qty) || qty < 0) continue;

        await this.movementsService.createMovement({
          product_id: item.p.id,
          movement_type: 'adjust',
          quantity: qty,
          note: `Inventário (${this.selectedCategory})`
        });
      }

      await this.loadProducts();
      this.toast('ok', 'Inventário finalizado');
    } catch (e: any) {
      this.toast('error', e?.message ?? 'Erro ao finalizar inventário');
    } finally {
      this.savingAll = false;
    }
  }

  trackById(_: number, p: Product) {
    return p.id;
  }
}
