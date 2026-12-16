import { Component, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chip-editor',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="chip-editor">
      <div class="chip-input-row">
        <input
          type="text"
          [placeholder]="placeholder()"
          [(ngModel)]="draft"
          (keydown.enter)="addDraft($event)"
        />
        <button type="button" class="btn btn-secondary btn-sm" (click)="addDraft($event)">
          + Add
        </button>
      </div>
      @if (values().length > 0) {
        <div class="chip-list" style="margin-top: 8px;">
          @for (item of values(); track item) {
            <span class="chip" [class]="chipClass()">
              {{ item }}
              <button type="button" class="chip-remove" (click)="removeItem(item)" title="Remove">×</button>
            </span>
          }
        </div>
      } @else {
        <div class="subtext" style="margin-top: 6px;">{{ emptyHint() }}</div>
      }
    </div>
  `,
  styles: [`
    .chip-input-row {
      display: flex;
      gap: 8px;
    }
    .chip-input-row input {
      flex: 1;
      padding: 8px 11px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 13.5px;
      outline: none;
    }
    .chip-input-row input:focus {
      border-color: #1d4ed8;
      box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.12);
    }
  `]
})
export class ChipEditorComponent {
  readonly values = input<string[]>([]);
  readonly placeholder = input('Type value and press Add');
  readonly emptyHint = input('No items added yet.');
  readonly chipClass = input('');
  readonly uppercase = input(false);

  readonly valuesChange = output<string[]>();

  readonly draft = signal('');

  addDraft(event: Event): void {
    event.preventDefault();
    const raw = this.draft().trim();
    if (!raw) {
      return;
    }
    const normalized = this.uppercase() ? raw.toUpperCase() : raw;
    const current = this.values();
    if (!current.some((v) => v.toLowerCase() === normalized.toLowerCase())) {
      this.valuesChange.emit([...current, normalized]);
    }
    this.draft.set('');
  }

  removeItem(item: string): void {
    this.valuesChange.emit(this.values().filter((v) => v !== item));
  }
}
