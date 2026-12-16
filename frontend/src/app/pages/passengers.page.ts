import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Passenger, PassengerRequest } from '../models/railway.models';
import { PassengerService } from '../services/passenger.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { ChipEditorComponent } from '../components/chip-editor.component';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-passengers-page',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent, ChipEditorComponent, LoadingStateComponent],
  template: `
    <div class="page-header-row">
      <div class="search-toolbar">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="Search by ID, name, email, city, phone, or language..."
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
        @if (searchTerm()) {
          <button type="button" class="btn btn-secondary btn-sm" (click)="clearSearch()">Clear</button>
        }
      </div>
      <button type="button" class="btn btn-primary" (click)="openAddModal()">+ Add Passenger</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Registered Passengers ({{ passengers().length }})</h3>
        <span class="subtext">Age is calculated dynamically from Date_of_Birth</span>
      </div>

      @if (loading()) {
        <app-loading-state label="Loading passengers..." />
      } @else if (passengers().length === 0) {
        <div class="empty-state">
          <h3>No passengers found</h3>
          <p>Add a passenger or refine your search filter.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Passenger Name</th>
                <th>DOB / Dynamic Age</th>
                <th>Gender</th>
                <th>Phones (Multivalued)</th>
                <th>Languages (Multivalued)</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (p of passengers(); track p.passengerId) {
                <tr>
                  <td class="tabular-nums"><strong>#{{ p.passengerId }}</strong></td>
                  <td>
                    <div><strong>{{ p.fullName }}</strong></div>
                    <div class="subtext">{{ p.email }}</div>
                  </td>
                  <td class="tabular-nums">
                    <div>{{ p.dateOfBirth }}</div>
                    <span class="badge badge-neutral">{{ p.age }} yrs</span>
                  </td>
                  <td>{{ p.gender }}</td>
                  <td>
                    <div class="chip-list">
                      @for (phone of p.phones; track phone) {
                        <span class="chip tabular-nums">{{ phone }}</span>
                      }
                    </div>
                  </td>
                  <td>
                    <div class="chip-list">
                      @for (lang of p.languages; track lang) {
                        <span class="chip amber">{{ lang }}</span>
                      }
                    </div>
                  </td>
                  <td>
                    <div>{{ p.address.houseNumber }}, {{ p.address.street }}</div>
                    <div class="subtext">{{ p.address.city }}, {{ p.address.state }} — {{ p.address.pinCode }}</div>
                  </td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn-icon view" (click)="openViewModal(p)">View</button>
                      <button type="button" class="btn-icon edit" (click)="openEditModal(p)">Edit</button>
                      <button type="button" class="btn-icon delete" (click)="askDelete(p)">Delete</button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Add / Edit Modal -->
    @if (formModalOpen()) {
      <div class="modal-backdrop" (click)="closeFormModal()">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ editingId() ? 'Edit Passenger #' + editingId() : 'Add New Passenger' }}</h3>
            <button type="button" class="modal-close" (click)="closeFormModal()">×</button>
          </div>
          <form (ngSubmit)="savePassenger()">
            <div class="modal-body">
              @if (formError()) {
                <div class="badge badge-cancelled" style="display: block; padding: 10px 14px; border-radius: 8px; margin-bottom: 14px;">
                  {{ formError() }}
                </div>
              }
              <div class="form-grid-3">
                <div class="form-field">
                  <label>First Name *</label>
                  <input type="text" [(ngModel)]="form.firstName" name="firstName" required />
                </div>
                <div class="form-field">
                  <label>Middle Name</label>
                  <input type="text" [(ngModel)]="form.middleName" name="middleName" placeholder="Optional" />
                </div>
                <div class="form-field">
                  <label>Last Name *</label>
                  <input type="text" [(ngModel)]="form.lastName" name="lastName" required />
                </div>

                <div class="form-field">
                  <label>Date of Birth * (Age: {{ getPreviewAge() !== null ? getPreviewAge() + ' yrs' : '—' }})</label>
                  <input type="date" [(ngModel)]="form.dateOfBirth" name="dateOfBirth" required />
                </div>
                <div class="form-field">
                  <label>Gender *</label>
                  <select [(ngModel)]="form.gender" name="gender" required>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div class="form-field">
                  <label>Email *</label>
                  <input type="email" [(ngModel)]="form.email" name="email" required />
                </div>
              </div>

              <div class="section-divider" style="margin: 18px 0 12px;">Composite Address</div>
              <div class="form-grid-3">
                <div class="form-field">
                  <label>House Number *</label>
                  <input type="text" [(ngModel)]="form.address.houseNumber" name="houseNumber" required />
                </div>
                <div class="form-field col-span-2">
                  <label>Street *</label>
                  <input type="text" [(ngModel)]="form.address.street" name="street" required />
                </div>
                <div class="form-field">
                  <label>City *</label>
                  <input type="text" [(ngModel)]="form.address.city" name="city" required />
                </div>
                <div class="form-field">
                  <label>State *</label>
                  <input type="text" [(ngModel)]="form.address.state" name="state" required />
                </div>
                <div class="form-field">
                  <label>PIN Code *</label>
                  <input type="text" [(ngModel)]="form.address.pinCode" name="pinCode" required />
                </div>
              </div>

              <div class="section-divider" style="margin: 18px 0 12px;">Multivalued Contact & Languages</div>
              <div class="form-grid">
                <div class="form-field">
                  <label>Phone Numbers *</label>
                  <app-chip-editor
                    [values]="form.phones"
                    (valuesChange)="form.phones = $event"
                    placeholder="e.g. +91-9845011223"
                    emptyHint="Add at least one phone number."
                  />
                </div>
                <div class="form-field">
                  <label>Languages *</label>
                  <app-chip-editor
                    [values]="form.languages"
                    (valuesChange)="form.languages = $event"
                    placeholder="e.g. English, Hindi, Kannada"
                    emptyHint="Add at least one spoken language."
                    chipClass="amber"
                  />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="closeFormModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : (editingId() ? 'Save Changes' : 'Create Passenger') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Modal (with direct inline multivalued phone/language management) -->
    @if (viewingPassenger(); as p) {
      <div class="modal-backdrop" (click)="viewingPassenger.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Passenger #{{ p.passengerId }} — {{ p.fullName }}</h3>
            <button type="button" class="modal-close" (click)="viewingPassenger.set(null)">×</button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div>
                <div class="detail-item-label">Full Name</div>
                <div class="detail-item-value">{{ p.fullName }}</div>
              </div>
              <div>
                <div class="detail-item-label">Email</div>
                <div class="detail-item-value">{{ p.email }}</div>
              </div>
              <div>
                <div class="detail-item-label">Date of Birth</div>
                <div class="detail-item-value tabular-nums">{{ p.dateOfBirth }}</div>
              </div>
              <div>
                <div class="detail-item-label">Calculated Age (Dynamic)</div>
                <div class="detail-item-value">{{ p.age }} years</div>
              </div>
              <div>
                <div class="detail-item-label">Gender</div>
                <div class="detail-item-value">{{ p.gender }}</div>
              </div>
              <div>
                <div class="detail-item-label">Bookings Count</div>
                <div class="detail-item-value tabular-nums">{{ p.bookingCount }}</div>
              </div>
              <div class="col-span-2">
                <div class="detail-item-label">Composite Address</div>
                <div class="detail-item-value">
                  {{ p.address.houseNumber }}, {{ p.address.street }}, {{ p.address.city }}, {{ p.address.state }} — {{ p.address.pinCode }}
                </div>
              </div>
            </div>

            <div class="section-divider" style="margin: 18px 0 12px;">Quick Manage Phone Numbers</div>
            <div class="chip-list" style="margin-bottom: 10px;">
              @for (ph of p.phones; track ph) {
                <span class="chip tabular-nums">
                  {{ ph }}
                  <button type="button" class="chip-remove" (click)="quickRemovePhone(p.passengerId, ph)" title="Remove phone">×</button>
                </span>
              }
            </div>
            <div style="display: flex; gap: 8px;">
              <input type="text" [(ngModel)]="quickPhone" placeholder="Add another phone number..." style="flex:1; padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;" />
              <button type="button" class="btn btn-secondary btn-sm" (click)="quickAddPhone(p.passengerId)">+ Add Phone</button>
            </div>

            <div class="section-divider" style="margin: 18px 0 12px;">Quick Manage Languages</div>
            <div class="chip-list" style="margin-bottom: 10px;">
              @for (lg of p.languages; track lg) {
                <span class="chip amber">
                  {{ lg }}
                  <button type="button" class="chip-remove" (click)="quickRemoveLanguage(p.passengerId, lg)" title="Remove language">×</button>
                </span>
              }
            </div>
            <div style="display: flex; gap: 8px;">
              <input type="text" [(ngModel)]="quickLanguage" placeholder="Add another language..." style="flex:1; padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;" />
              <button type="button" class="btn btn-secondary btn-sm" (click)="quickAddLanguage(p.passengerId)">+ Add Language</button>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="viewingPassenger.set(null)">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="deleteTarget() !== null"
      title="Delete Passenger"
      [message]="'Delete passenger ' + (deleteTarget()?.fullName ?? '') + ' (#' + (deleteTarget()?.passengerId ?? '') + ')? This cannot be undone.'"
      [busy]="deleting()"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `
})
export class PassengersPageComponent implements OnInit {
  private readonly passengerService = inject(PassengerService);
  private readonly notifications = inject(NotificationService);

  readonly passengers = signal<Passenger[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');

  readonly formModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal<string | null>(null);
  readonly viewingPassenger = signal<Passenger | null>(null);
  readonly deleteTarget = signal<Passenger | null>(null);

  form: PassengerRequest = this.blankForm();
  quickPhone = '';
  quickLanguage = '';

  getPreviewAge(): number | null {
    if (!this.form.dateOfBirth) return null;
    const dob = new Date(this.form.dateOfBirth);
    if (isNaN(dob.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return Math.max(0, age);
  }

  ngOnInit(): void {
    this.loadPassengers();
  }

  loadPassengers(): void {
    this.loading.set(true);
    this.passengerService.getAll(this.searchTerm()).subscribe({
      next: (list) => {
        this.passengers.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to fetch passengers.'));
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadPassengers();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadPassengers();
  }

  openAddModal(): void {
    this.editingId.set(null);
    this.form = this.blankForm();
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openEditModal(p: Passenger): void {
    this.editingId.set(p.passengerId);
    this.form = {
      firstName: p.firstName,
      middleName: p.middleName ?? '',
      lastName: p.lastName,
      dateOfBirth: p.dateOfBirth,
      gender: p.gender,
      email: p.email,
      address: { ...p.address },
      phones: [...p.phones],
      languages: [...p.languages]
    };
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openViewModal(p: Passenger): void {
    this.quickPhone = '';
    this.quickLanguage = '';
    this.viewingPassenger.set(p);
  }

  closeFormModal(): void {
    this.formModalOpen.set(false);
  }

  savePassenger(): void {
    if (!this.form.firstName.trim() || !this.form.lastName.trim() || !this.form.dateOfBirth || !this.form.email.trim()) {
      this.formError.set('First name, last name, date of birth, and email are required.');
      return;
    }
    if (!this.form.address.houseNumber.trim() || !this.form.address.street.trim() || !this.form.address.city.trim() || !this.form.address.state.trim() || !this.form.address.pinCode.trim()) {
      this.formError.set('All composite address fields are required.');
      return;
    }
    if (this.form.phones.length === 0 || this.form.languages.length === 0) {
      this.formError.set('Provide at least one phone number and one language.');
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ = id ? this.passengerService.update(id, this.form) : this.passengerService.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.notifications.success(id ? 'Passenger updated successfully.' : 'Passenger created successfully.');
        this.loadPassengers();
      },
      error: (err) => {
        this.saving.set(false);
        const msg = extractErrorMessage(err);
        this.formError.set(msg);
        this.notifications.error(msg);
      }
    });
  }

  askDelete(p: Passenger): void {
    this.deleteTarget.set(p);
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.deleting.set(true);
    this.passengerService.delete(target.passengerId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.success(`Passenger #${target.passengerId} deleted.`);
        this.loadPassengers();
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.error(extractErrorMessage(err));
      }
    });
  }

  quickAddPhone(id: number): void {
    const val = this.quickPhone.trim();
    if (!val) return;
    this.passengerService.addPhone(id, val).subscribe({
      next: (updated) => {
        this.quickPhone = '';
        this.viewingPassenger.set(updated);
        this.notifications.success('Phone number added.');
        this.loadPassengers();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickRemovePhone(id: number, phone: string): void {
    this.passengerService.removePhone(id, phone).subscribe({
      next: (updated) => {
        this.viewingPassenger.set(updated);
        this.notifications.success('Phone number removed.');
        this.loadPassengers();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickAddLanguage(id: number): void {
    const val = this.quickLanguage.trim();
    if (!val) return;
    this.passengerService.addLanguage(id, val).subscribe({
      next: (updated) => {
        this.quickLanguage = '';
        this.viewingPassenger.set(updated);
        this.notifications.success('Language added.');
        this.loadPassengers();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickRemoveLanguage(id: number, language: string): void {
    this.passengerService.removeLanguage(id, language).subscribe({
      next: (updated) => {
        this.viewingPassenger.set(updated);
        this.notifications.success('Language removed.');
        this.loadPassengers();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  private blankForm(): PassengerRequest {
    return {
      firstName: '',
      middleName: '',
      lastName: '',
      dateOfBirth: '',
      gender: 'Male',
      email: '',
      address: { houseNumber: '', street: '', city: '', state: '', pinCode: '' },
      phones: [],
      languages: []
    };
  }
}
