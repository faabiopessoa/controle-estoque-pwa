import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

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
}

@Injectable({
  providedIn: 'root'
})
export class ProductsService {

  constructor(private supabase: SupabaseService) { }

  async listActive(): Promise<Product[]> {
    const { data,error } = await this.supabase.client
      .from('products')
      .select('*')
      .eq('active', true)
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
    const { data,error } = await this.supabase.client
      .from('products')
      .insert({
        name: payload.name,
        category: payload.category ?? null,
        unit: payload.unit,
        min_stock: payload.min_stock,
        current_stock: payload.current_stock ?? 0,
      })
      .select('*')
      .single();

    if (error) throw error;
    return data as Product;
  }

  async update(id: string, patch: Partial<Pick<Product, 'name'|'category'|'unit'|'min_stock'|'active'>>): Promise<Product> {
    const { data,error } = await this.supabase.client
      .from('products')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    return data as Product;
  }
}
