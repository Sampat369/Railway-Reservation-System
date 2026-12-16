import { Component, inject } from '@angular/core';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of notificationService.toasts(); track toast.id) {
        <div class="toast-item" [class]="toast.type">
          <span class="toast-badge">
            @if (toast.type === 'success') { ✓ }
            @else if (toast.type === 'error') { ! }
            @else { i }
          </span>
          <span class="toast-text">{{ toast.text }}</span>
          <button type="button" class="toast-close" (click)="notificationService.dismiss(toast.id)" aria-label="Dismiss">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      top: 18px;
      right: 18px;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 390px;
      width: calc(100vw - 36px);
    }
    .toast-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-radius: 11px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
      font-size: 13.5px;
      font-weight: 500;
      color: #0f172a;
    }
    .toast-item.success { border-left: 4px solid #059669; }
    .toast-item.error { border-left: 4px solid #dc2626; }
    .toast-item.info { border-left: 4px solid #0284c7; }
    .toast-badge {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 800;
      flex-shrink: 0;
    }
    .success .toast-badge { background: #d1fae5; color: #065f46; }
    .error .toast-badge { background: #fee2e2; color: #991b1b; }
    .info .toast-badge { background: #e0f2fe; color: #075985; }
    .toast-text { flex: 1; line-height: 1.35; }
    .toast-close {
      background: none;
      border: none;
      color: #64748b;
      cursor: pointer;
      font-size: 18px;
      line-height: 1;
      padding: 2px 4px;
    }
  `]
})
export class ToastContainerComponent {
  readonly notificationService = inject(NotificationService);
}
