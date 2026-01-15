import { Component } from '@angular/core';
import { MetricCardComponent } from '../../components/metric-card/metric-card.component';
import { ItemRowComponent, DashboardItem } from '../../components/item-row/item-row.component';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [MetricCardComponent, ItemRowComponent, NgFor],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent {
  // Metricas principais
  metrics = [
    { title: 'Críticos', value: 3, subtitle: 'Abaixo do mínimo ou zerados', variant: 'critical' as const },
    { title: 'Atenção', value: 5, subtitle: 'Perto do mínimo', variant: 'warning' as const },
    { title: 'OK', value: 42, subtitle: 'Itens normais', variant: 'ok' as const },
  ]

  // Itens criticos
  criticalItems: DashboardItem[] = [
    { name: 'Frango', category: 'Proteínas', qty: 2, min: 8, unit: 'kg', status: 'critical', note: 'Abaixo do mínimo' },
    { name: 'Arroz', category: 'Secos', qty: 3, min: 6, unit: 'kg', status: 'warning', note: 'Perto do mínimo' },
    { name: 'Óleo', category: 'Cozinha', qty: 0, min: 4, unit: 'L', status: 'critical', note: 'Zerado' },
    { name: 'Alface', category: 'Hortifruti', qty: 1, min: 3, unit: 'un', status: 'warning', note: 'Perto do mínimo' },
    { name: 'Feijão', category: 'Secos', qty: 2, min: 5, unit: 'kg', status: 'warning', note: 'Perto do mínimo' },
  ];

    // Sugestão de compras
    shoppingSuggestions: DashboardItem[] = [
      { name: 'Óleo', category: 'Cozinha', qty: 0, min: 4, unit: 'L', status: 'critical', note: 'Comprar hoje' },
      { name: 'Frango', category: 'Proteínas', qty: 2, min: 8, unit: 'kg', status: 'critical', note: 'Repor estoque' },
      { name: 'Arroz', category: 'Secos', qty: 3, min: 6, unit: 'kg', status: 'warning', note: 'Planejar compra' },
    ];

    goTo(path: string) {
      window.location.href = path;
    }
}
