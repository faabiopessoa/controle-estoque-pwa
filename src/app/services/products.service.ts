import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { BranchContextService } from './branch-context.service';

export type ProductUnit = 'kg' | 'un' | 'L';

export interface Product {
  id: string;
  name: string;
  category: string | null;
  unit: ProductUnit;
  min_stock: number;
  current_stock: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  branch_id: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  constructor(private supabase: SupabaseService, private branchCtx: BranchContextService) { }

  private requireBranchId(): string {
    const id = this.branchCtx.activeBranch?.id;
    if (!id) throw new Error('Unidade ativa não definida');
    return id;
  }

  async listActive(): Promise<Product[]> {
    const branchId = this.requireBranchId();

    const { data,error } = await this.supabase.client
      .from('products')
      .select('*')
      .eq('active', true)
      .eq('branch_id', branchId)
      .order('name', {ascending: true});

    if (error) throw error;
    return (data ?? []) as Product[];
  }

  async create(payload: {
    name: string;
    category?: string | null;
    unit: ProductUnit;
    min_stock: number;
    current_stock?: number;
  }) : Promise<Product> {
    const branchId = this.requireBranchId();

    const { data,error } = await this.supabase.client
      .from('products')
      .insert({
        name: payload.name,
        category: payload.category ?? null,
        unit: payload.unit,
        min_stock: payload.min_stock,
        current_stock: payload.current_stock ?? 0,
        branch_id: branchId,
      })
      .select('*')
      .single();

    if (error) throw error;
    return data as Product;
  }

  async update(id: string, patch: Partial<Pick<Product, 'name'|'category'|'unit'|'min_stock'|'active'>>): Promise<Product> {
    const branchId = this.requireBranchId();
    
    const { data,error } = await this.supabase.client
      .from('products')
      .update(patch)
      .eq('id', id)
      .eq('branch_id', branchId)
      .select('*')
      .single();

    if (error) throw error;
    return data as Product;
  }
}
