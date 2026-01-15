import { Component, Input } from '@angular/core';
import { NgClass, NgIf } from '@angular/common';

export type ItemStatus = 'critical' | 'warning' | 'ok';

export interface DashboardItem {
  name: string;
  category?: string;
  qty: number;
  min: number;
  unit?: string; // ex: "kg", "un", "L"
  status: ItemStatus;
  note?: string; // ex: "Abaixo do mínimo"
}

@Component({
  selector: 'app-item-row',
  imports: [NgClass, NgIf],
  templateUrl: './item-row.component.html',
  styleUrl: './item-row.component.scss'
})
export class ItemRowComponent {
  @Input({ required: true }) item!: DashboardItem;

  get qtyText(): string {
    const u = this.item.unit ? ` ${this.item.unit}` : '';
    return `${this.item.qty}${u}`;
  }

  get minText(): string {
    const u = this.item.unit ? ` ${this.item.unit}` : '';
    return `${this.item.min}${u}`;
  }

}
