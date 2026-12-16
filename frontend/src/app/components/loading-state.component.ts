import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-state',
  standalone: true,
  template: `
    <div class="loading-box">
      <div class="spinner"></div>
      <span>{{ label() }}</span>
    </div>
  `,
  styles: [`
    .loading-box {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 40px 16px;
      color: #475569;
      font-size: 14px;
      font-weight: 500;
    }
    .spinner {
      width: 22px;
      height: 22px;
      border: 3px solid #e2e8f0;
      border-top-color: #1d4ed8;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class LoadingStateComponent {
  readonly label = input('Loading records from MySQL...');
}
