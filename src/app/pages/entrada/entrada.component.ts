import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService, Product } from '../../services/products.service';
import { LucideAngularModule, PackagePlus, Utensils, Wine, Recycle, AlertTriangle, Image, X, Beef, ArrowLeft, Search, PlusCircle  } from 'lucide-angular';
import { MovementsService } from '../../services/movements.service';
import { Subscription } from 'rxjs';
import { BranchContextService } from '../../services/branch-context.service';

type CategoryKey = 'Proteínas' | 'Insumos' | 'Bebidas' | 'Descartáveis';
type Step = 'select-category' | 'select-product';

@Component({
  selector: 'app-entrada',
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './entrada.component.html',
  styleUrl: './entrada.component.scss'
})
export class EntradaComponent implements OnInit, OnDestroy{
  readonly Package = PackagePlus;
  readonly Utensils = Utensils;
  readonly Wine = Wine;
  readonly Recycle = Recycle;
  readonly Alert = AlertTriangle;
  readonly Image = Image;
  readonly X = X;
  readonly Beef = Beef;
  readonly Arrow = ArrowLeft;
  readonly Search = Search;
  readonly PlusCircle = PlusCircle;

  errorMsg = '';
  private errorTimer?: ReturnType<typeof setTimeout>;

  private branchSub?: Subscription;

  loading = true;
  products: Product[] = [];

  step: Step = 'select-category';
  selectedCategory: CategoryKey | null = null;
  search = '';

  modalOpen = false;
  saving = false;
  selectedProduct: Product | null = null;

  entry = {
    quantity: null as number | null,
    note: ''
  };

  categories: { key: CategoryKey; label: string; icon: any}[] = [
    { key: 'Proteínas', label: 'Proteínas', icon: this.Beef },
    { key: 'Insumos', label: 'Insumos', icon: this.Utensils },
    { key: 'Bebidas', label: 'Bebidas', icon: this.Wine },
    { key: 'Descartáveis', label: 'Descartáveis', icon: this.Recycle }
  ];

  constructor(private productsService: ProductsService, private movementsService: MovementsService, private branchCtx: BranchContextService) {}

  ngOnInit() {
    this.branchSub = this.branchCtx.activeBranch$.subscribe(() => {
      this.closeModal();
      this.changeCategory();
      this.loadProducts();
    });
  }

  ngOnDestroy() {
    this.branchSub?.unsubscribe();
  }

  private showError(message: string) {
    this.errorMsg = message;
    if (this.errorTimer) clearTimeout(this.errorTimer);
    this.errorTimer = setTimeout(() => (this.errorMsg = ''), 2500);
  }

  async loadProducts() {
    this.loading = true;
    try {
      this.products = await this.productsService.listActive();
    } catch (e: any) {
      this.showError(e?.message ?? 'Erro ao carregar produtos');
    } finally {
      this.loading = false;
    }
  }

  selectCategory(cat: CategoryKey) {
    this.selectedCategory = cat;
    this.step = 'select-product';
    this.search = '';
  }

  changeCategory() {
    this.selectedCategory = null;
    this.step = 'select-category';
    this.search = '';
  }

  get filteredProducts(): Product[] {
    const q = this.search.trim().toLowerCase();
    const cat = this.selectedCategory;
    if (!cat) return [];

    return this.products.filter((p) => {
      const byCategory = (p.category ?? '') === cat;
      const bySearch = !q || (p.name ?? '').toLowerCase().includes(q);
      return byCategory && bySearch;
    });
  }

  openEntryModal(p: Product) {
    this.selectedProduct = p;
    this.modalOpen = true;
    document.body.style.overflow = 'hidden';

    this.entry = {
      quantity: null,
      note: ''
    };
  }

  closeModal() {
    this.modalOpen = false;
    this.saving = false;
    this.selectedProduct = null;
    document.body.style.overflow = '';
  }

  onOverlayClick(evt: MouseEvent) {
    if ((evt.target as HTMLElement).classList.contains('modal-overlay')) {
      this.closeModal();
    }
  }

  async saveEntry() {
    if (!this.selectedProduct) return;

    const qty = Number(this.entry.quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      this.showError('Informe uma quantidade válida');
      return;
    }

    this.saving = true;

    try {
      await this.movementsService.createMovement({
        product_id: this.selectedProduct.id,
        movement_type: 'in',
        quantity: qty,
        note: this.entry.note?.trim() || undefined
      });

      await this.loadProducts();

      this.closeModal();
    } catch (e: any) {
      this.showError(e?.message ?? 'Erro ao registrar entrada');
    } finally {
      this.saving = false;
    }
  }

  trackById(_: number, p: Product) {
    return p.id;
  }
}
