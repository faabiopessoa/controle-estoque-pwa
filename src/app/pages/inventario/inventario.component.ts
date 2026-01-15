import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductsService, Product } from '../../services/products.service';
import { MovementsService } from '../../services/movements.service';
import { LucideAngularModule, Beef, Utensils, Wine, Recycle, AlertTriangle } from 'lucide-angular';

type CategoryKey = 'Proteínas' | 'Insumos' | 'Bebidas' | 'Descartáveis';
type Step = 'select-category' | 'count';

@Component({
  selector: 'app-inventario',
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.scss'
})
export class InventarioComponent implements OnInit {
  readonly Utensils = Utensils;
  readonly Wine = Wine;
  readonly Recycle = Recycle;
  readonly Beef = Beef;
  readonly Alert = AlertTriangle;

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

  constructor(private productsService: ProductsService, movementsService: MovementsService) {}

  async ngOnInit() {
    await this.loadProducts();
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
}
