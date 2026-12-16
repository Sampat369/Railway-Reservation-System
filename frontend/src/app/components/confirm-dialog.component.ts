import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="cancelled.emit()">
        <div class="modal-card narrow" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ title() }}</h3>
            <button type="button" class="modal-close" (click)="cancelled.emit()">×</button>
          </div>
          <div class="modal-body">
            <p style="margin: 0; color: var(--text-muted); line-height: 1.55;">
              {{ message() }}
            </p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" [disabled]="busy()" (click)="cancelled.emit()">Cancel</button>
            <button type="button" class="btn btn-danger" [disabled]="busy()" (click)="confirmed.emit()">
              {{ busy() ? 'Deleting...' : confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  readonly open = input(false);
  readonly title = input('Confirm Delete');
  readonly message = input('Are you sure you want to delete this record?');
  readonly confirmLabel = input('Delete');
  readonly busy = input(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
