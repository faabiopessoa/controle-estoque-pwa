import { Component, Input } from '@angular/core';
import { NgClass, NgIf } from '@angular/common';

type Variant = 'critical' | 'warning' | 'ok' | 'info';

@Component({
  selector: 'app-metric-card',
  imports: [NgClass, NgIf],
  templateUrl: './metric-card.component.html',
  styleUrl: './metric-card.component.scss'
})
export class MetricCardComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) value!: number | string;
  @Input() subtitle?: string;
  @Input() variant: Variant = 'info';
}
