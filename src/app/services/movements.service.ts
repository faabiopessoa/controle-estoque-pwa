import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { BranchContextService } from './branch-context.service';

export type MovementType = 'in' | 'out' | 'adjust';

@Injectable({
  providedIn: 'root'
})
export class MovementsService {

  constructor(private supabase: SupabaseService, private branchCtx: BranchContextService) { }

  private requireBranchId(): string {
    const id = this.branchCtx.activeBranch?.id;
    if (!id) throw new Error('Unidade ativa não definida');
    return id;
  }

  async createMovement(payload: {
    product_id: string;
    movement_type: MovementType;
    quantity: number;
    note?: string;
  }) {
    const qty = Number(payload.quantity);
    const isAdjust = payload.movement_type === 'adjust';

    if (!Number.isFinite(qty) || (isAdjust ? qty < 0 : qty <= 0)){
      throw new Error('Quantidade inválida');
    }

    const branchId = this.requireBranchId();

    const { data: productRow, error: productErr } = await this.supabase.client
      .from('products')
      .select('id, branch_id')
      .eq('id', payload.product_id)
      .single();

    if (productErr) throw productErr;
    if (!productRow || productRow.branch_id !== branchId) {
      throw new Error('Produto não pertence à unidade ativa');
    }

    const { data: sessionData } = await this.supabase.getSession();
    const userId = sessionData.session?.user?.id ?? null;

    const { data,error } = await this.supabase.client
      .from('stock_movements')
      .insert({
        product_id: payload.product_id,
        movement_type: payload.movement_type,
        quantity: qty,
        note: payload.note ?? null,
        created_by: userId,
      })
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  async listRecent(limit = 200) {
    const branchId = this.requireBranchId();

    const { data, error } = await this.supabase.client
      .from('stock_movements')
      .select(`
          id,
          movement_type,
          quantity,
          note,
          created_at,
          created_by,
          product:products (
          id,
          name,
          category,
          unit,
          branch_id
          )
        `)
        .order('created_at', {ascending: false})
        .limit(limit);

      if (error) throw error;
      const rows = (data ?? []).filter((r: any) => r.product?.branch_id === branchId);

      const userIds = Array.from(
        new Set(rows.map((r: any) => r.created_by).filter(Boolean))
      ) as string[];

      let userMap = new Map<string, string>();

      if (userIds.length) {
        const { data: profiles, error: profilesErr } = await this.supabase.client
          .from('profiles')
          .select('id, username')
          .in('id', userIds);

        if (profilesErr) throw profilesErr;

        (profiles ?? []).forEach((p: any) =>
          userMap.set(p.id,p.username)
        );
      }

      return rows.map((r: any) => ({
        ...r, created_by_name: r.created_by ? (userMap.get(r.created_by) ?? 'Usuário') : 'Sistema'
      }));
  }
}
