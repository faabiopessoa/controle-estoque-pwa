import { Component, ElementRef, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Branch } from '../../services/session-context.service';

@Component({
  selector: 'app-branch-selector',
  imports: [CommonModule],
  templateUrl: './branch-selector.component.html',
  styleUrl: './branch-selector.component.scss'
})
export class BranchSelectorComponent {
  @Input({ required: true }) branches: Branch[] = [];
  @Input({ required: true }) activeBranchId: string | null = null;

  @Output() branchChange = new EventEmitter<string>();

  open = false;

  constructor(private el: ElementRef<HTMLElement>) {}

  get activeBranchName(): string {
    const b = this.branches.find(x => x.id === this.activeBranchId);
    return b?.name ?? 'Selecionar unidade';
  }

  toggle() {
    if (this.branches.length <= 1) return;
    this.open = !this.open;
  }

  selectBranch(branchId: string) {
    if (branchId === this.activeBranchId) {
      this.open = false;
      return;
    }
    this.branchChange.emit(branchId);
    this.open = false;
  }

  @HostListener('document:click', ['$event'])
  onDoClick(event: MouseEvent) {
    if (!this.open) return;
    const target = event.target as Node | null;
    if (target && !this.el.nativeElement.contains(target)) {
      this.open = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEsc() {
    this.open = false;
  }

}
