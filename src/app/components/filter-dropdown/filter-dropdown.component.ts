import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ChevronDown, Check } from 'lucide-angular';

export type DropdownOption = { value: string; label: string };

@Component({
  selector: 'app-filter-dropdown',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './filter-dropdown.component.html',
  styleUrl: './filter-dropdown.component.scss',
})
export class FilterDropdownComponent {
  readonly ChevronDown = ChevronDown;
  readonly Check = Check;

  @Input() label = '';
  @Input() placeholder = 'Selecionar';
  @Input() options: DropdownOption[] = [];
  @Input() value: string | null = null;
  @Input() disabled = false;

  @Output() valueChange = new EventEmitter<string>();

  open = false;

  constructor(private el: ElementRef) {}

  get selectedLabel(): string {
    const found = this.options.find(o => o.value === this.value);
    return found?.label ?? this.placeholder;
  }

  toggle(): void {
    if (this.disabled) return;
    this.open = !this.open;
  }

  close(): void {
    this.open = false;
  }

  pick(v: string): void {
    this.valueChange.emit(v);
    this.close();
  }

  @HostListener('document:click', ['$event'])
  onDocClick(evt: MouseEvent) {
    if (!this.open) return;
    if (!this.el.nativeElement.contains(evt.target)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    this.close();
  }
}
