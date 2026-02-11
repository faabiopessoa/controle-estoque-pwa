import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export type StockTone = 'critical' | 'attention' | 'ok';

export interface DashboardKPIs {
  activeProducts: number;
  categories: number;
  zeroStock: number;
  critical: number;
  attention: number;
  ok: number;
}

export interface RecentMovementRow {
  id: string;
  created_at: string;
  movement_type: 'in' | 'out' | 'adjust';
  quantity: number;
  note: string | null;

  product: {
    id: string;
    name: string;
    unit: string;
    category: string | null;
    branch_id: string;
  } | null;

  created_by_name: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private supabase: SupabaseService) { }

  private async countProducts(params: {
    branchId: string;
    active?: boolean;
    currentStockEq?: number;
    currentStockLte?: number;
    currentStockGte?: number;
    currentStockGt?: number;
  }) : Promise<number> {
    let q = this.supabase.client
      .from('products')
      .select('id', { count: 'exact', head: true})
      .eq('branch_id', params.branchId);

    if (typeof params.active === 'boolean') q = q.eq('active', params.active);
    if (typeof params.currentStockEq === 'number') q = q.eq('current_stock', params.currentStockEq);
    if (typeof params.currentStockLte === 'number') q = q.lte('current_stock', params.currentStockLte);
    if (typeof params.currentStockGte === 'number') q = q.gte('current_stock', params.currentStockGte);
    if (typeof params.currentStockGt === 'number') q = q.gt('current_stock', params.currentStockGt);

    const { count, error } = await q;
    if (error) throw error;
    return count ?? 0;
  }

  async getKPIs(branchId: string): Promise<DashboardKPIs> {
    const categoriesPromise = this.supabase.client
      .from('products')
      .select('category')
      .eq('branch_id', branchId)
      .eq('active',true);

    const [
      activeProducts,
      zeroStock,
      critical,
      attention,
      ok,
      categoriesRes,
    ] = await Promise.all([
      this.countProducts({ branchId, active: true }),
      this.countProducts({ branchId, active: true, currentStockEq: 0 }),
      this.countProducts({ branchId, active: true, currentStockLte: 3 }),
      this.countProducts({ branchId, active: true, currentStockGte: 4, currentStockLte: 8 }),
      this.countProducts({ branchId, active: true, currentStockGt: 8 }),
      categoriesPromise,
    ]);

    if (categoriesRes.error) throw categoriesRes.error;

    const set = new Set<string>();
    for (const row of categoriesRes.data ?? []) {
      const c = row?.category;
      if (c) set.add(c);
    }

    return {
      activeProducts,
      categories: set.size,
      zeroStock,
      critical,
      attention,
      ok,
    };
  }

  async getRecentMovements(branchId: string, limit = 8): Promise<RecentMovementRow[]> {
    const { data, error } = await this.supabase.client
      .from('stock_movements')
      .select(`
        id,
        created_at,
        movement_type,
        quantity,
        note,
        products!inner (
          id,
          name,
          unit,
          category,
          branch_id
        ),
        profiles:created_by (
          username
        )
      `)
      .eq('products.branch_id', branchId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    const rows = (data ?? []).map((r: any) => ({
      id: r.id,
      created_at: r.created_at,
      movement_type: r.movement_type,
      quantity: Number(r.quantity),
      note: r.note ?? null,
      product: r.products
        ? {
            id: r.products.id,
            name: r.products.name,
            unit: r.products.unit,
            category: r.products.category ?? null,
            branch_id: r.products.branch_id,
          }
        : null,
      created_by_name: r.profiles?.username ?? 'Sistema', 
    })) as RecentMovementRow[];

    return rows;
  }

  getToneFromStock(current: number): StockTone {
    if (current <= 3) return 'critical';
    if (current <= 8) return 'attention';
    return 'ok';
  }
}
