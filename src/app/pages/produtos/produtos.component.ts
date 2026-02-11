import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService, Product, ProductUnit } from '../../services/products.service';
import { LucideAngularModule, Package, Utensils, Wine, Recycle, AlertTriangle, Image, X, Beef, Pencil, History, Trash2 } from 'lucide-angular';
import { Subscription } from 'rxjs';
import { BranchContextService } from '../../services/branch-context.service';
import { Router } from '@angular/router';

type CategoryKey = 'all' | 'Proteínas' |'Insumos' | 'Bebidas' | 'Descartáveis';

@Component({
  selector: 'app-produtos',
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './produtos.component.html',
  styleUrl: './produtos.component.scss'
})
export class ProdutosComponent implements OnInit, OnDestroy {
  readonly Package = Package;
  readonly Utensils = Utensils;
  readonly Wine = Wine;
  readonly Recycle = Recycle;
  readonly Alert = AlertTriangle;
  readonly Image = Image;
  readonly X = X;
  readonly Beef = Beef;
  readonly Pencil = Pencil;
  readonly History = History;
  readonly Trash = Trash2;

  private branchSub?: Subscription;

  loading = true;
  errorMsg = '';
  private errorTimer?: ReturnType<typeof setTimeout>;

  products: Product[] = [];

  formOpen = false;
  saving = false;

  editingId: string | null = null;

  selectedCategory: CategoryKey = 'all';
  search = '';

  categories: { key: CategoryKey; label: string; icon: any}[] = [
    { key: 'all', label: 'Todos', icon: this.Package},
    { key: 'Proteínas', label: 'Proteínas', icon: this.Beef},
    { key: 'Insumos', label: 'Insumos', icon: this.Utensils},
    { key: 'Bebidas', label: 'Bebidas', icon: this.Wine},
    { key: 'Descartáveis', label: 'Descartáveis', icon: this.Recycle}
  ];

  form = {
    name: '',
    category: 'Proteínas' as Exclude<CategoryKey, 'all'>,
    unit: 'kg' as ProductUnit,
    min_stock: 0
  };

  constructor(private productsService: ProductsService, private branchCtx: BranchContextService, private router: Router) {}

  ngOnInit() {
    this.branchSub = this.branchCtx.activeBranch$.subscribe(() => {
      this.loadProducts();
    });
  }

  ngOnDestroy() {
    this.branchSub?.unsubscribe();
  }

  async loadProducts() {
    this.loading = true;
    this.errorMsg = '';

    try {
      this.products = await this.productsService.listActive();
    } catch (e: any) {
      this.showError(e?.message ?? 'Erro ao carregar produto');
    } finally {
      this.loading = false;
    }
  }

  get filteredProducts(): Product[] {
    const q = this.search.trim().toLowerCase();

    return this.products.filter((p) => {
      const byCategory = this.selectedCategory === 'all' || (p.category ?? '') === this.selectedCategory;

      const bySearch = !q || (p.name ?? '').toLowerCase().includes(q);

      return byCategory && bySearch;
    });
  }

  getStockTone(p: Product): 'critical' | 'warning' | 'ok' {
    if (p.current_stock <= 0) return 'critical';
    if (p.current_stock < p.min_stock) return 'critical';
    if (p.current_stock < p.min_stock * 1.2) return 'warning';
    return 'ok';
  }

  openForm() {
    this.editingId = null;
    this.formOpen = true;
    document.body.style.overflow = 'hidden';

    this.form = {
      name: '',
      category: 'Proteínas',
      unit: 'kg',
      min_stock: 0
    };
  }

  openEdit(p: Product) {
    this.editingId = p.id;
    this.formOpen = true;
    document.body.style.overflow = 'hidden';

    this.form = {
      name: p.name ?? '',
      category: (p.category as any) ?? 'Proteínas',
      unit: p.unit,
      min_stock: p.min_stock ?? 0
    };
  }

  closeForm() {
    this.formOpen = false;
    this.saving = false;
    this.editingId = null;

    this.form = {
      name: '',
      category: 'Proteínas',
      unit: 'kg',
      min_stock: 0
    };

    document.body.style.overflow = '';
  }

  private showError(message: string) {
    this.errorMsg = message;

    if (this.errorTimer) clearTimeout(this.errorTimer);

    this.errorTimer = setTimeout(() => {
      this.errorMsg = '';
    }, 3000);
  }

  async save() {
    const name = this.form.name.trim();
    if (!name) {
      this.showError('Informe o nome do produto');
      return;
    }
    if (this.form.min_stock < 0) {
      this.showError('Estoque mínimo inválido');
      return;
    }

    this.saving = true;
    try {
      if (this.editingId) {
        const updated = await this.productsService.update(this.editingId, {
          name,
          category: this.form.category,
          unit: this.form.unit,
          min_stock: this.form.min_stock
        });

        this.products = this.products.map(p => (p.id === updated.id ? updated : p));
        this.closeForm();
        return;
      }

      const created = await this.productsService.create({
        name,
        category: this.form.category,
        unit: this.form.unit,
        min_stock: this.form.min_stock
      });

      this.products = [...this.products, created].sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''));
      this.closeForm();
    } catch (e:any) {
      this.showError(e?.message ?? 'Erro ao salvar produto');
    } finally {
      this.saving = false;
    }
  }

  editProduct(p: Product) {
    this.openEdit(p);
  }

  openHistory(p: Product) {
    this.router.navigate(['/historico'], {
      queryParams: { productId: p.id }
    });
  }

  async deleteProduct(p: Product) {
    const ok = confirm(`Excluir "${p.name}"? (o produto ficará inativo)`);
    if (!ok) return;

    try{
      await this.productsService.update(p.id, { active: false });
      this.products = this.products.filter(x => x.id !== p.id);
    } catch (e: any) {
      this.showError(e?.message ?? 'Erro ao excluir produto');
    }
  }

  onOverlayClick(evt: MouseEvent) {
    if((evt.target as HTMLElement).classList.contains('modal-overlay')) {
      this.closeForm();
    }
  }

  get modalTitle() {
    return this.editingId ? 'Editar Produto' : 'Novo Produto';
  }

  get modalCta() {
    if (this.saving) return 'Salvando...';
    return this.editingId ? 'Salvar alterações' : 'Salvar';
  }
}
