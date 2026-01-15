import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

export type MovementType = 'in' | 'out' | 'adjust';

@Injectable({
  providedIn: 'root'
})
export class MovementsService {

  constructor(private supabase: SupabaseService) { }

  async createMovement(payload: {
    product_id: string;
    movement_type: MovementType;
    quantity: number;
    note?: string;
  }) {
    const qty = Number(payload.quantity);
    if (!Number.isFinite(qty) || qty <= 0){
      throw new Error('Quantidade inválida');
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
}
