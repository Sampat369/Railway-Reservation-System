import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Station, StationRequest } from '../models/railway.models';
import { StationService } from '../services/station.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { ChipEditorComponent } from '../components/chip-editor.component';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-stations-page',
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
            placeholder="Search by Station ID, name, location, city, state, or facility..."
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
        @if (searchTerm()) {
          <button type="button" class="btn btn-secondary btn-sm" (click)="clearSearch()">Clear</button>
        }
      </div>
      <button type="button" class="btn btn-primary" (click)="openAddModal()">+ Add Station</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Railway Stations ({{ stations().length }})</h3>
        <span class="subtext">Station_Name and Station_Location are independent; Facilities attach directly to Station</span>
      </div>

      @if (loading()) {
        <app-loading-state label="Loading stations..." />
      } @else if (stations().length === 0) {
        <div class="empty-state">
          <h3>No stations found</h3>
          <p>Add a station or clear your search filter.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Station ID</th>
                <th>Station Name</th>
                <th>Station Location</th>
                <th>City / State</th>
                <th>Facilities (Multivalued)</th>
                <th>Stopping Trains</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of stations(); track s.stationId) {
                <tr>
                  <td class="tabular-nums"><strong>#{{ s.stationId }}</strong></td>
                  <td><strong>{{ s.stationName }}</strong></td>
                  <td>{{ s.stationLocation }}</td>
                  <td>
                    <div>{{ s.city }}</div>
                    <div class="subtext">{{ s.state }}</div>
                  </td>
                  <td>
                    @if (s.facilities.length === 0) {
                      <span class="subtext">None listed</span>
                    } @else {
                      <div class="chip-list">
                        @for (fac of s.facilities; track fac) {
                          <span class="chip emerald">{{ fac }}</span>
                        }
                      </div>
                    }
                  </td>
                  <td>
                    @if (s.trains.length === 0) {
                      <span class="subtext">0 trains</span>
                    } @else {
                      <div class="chip-list">
                        @for (tr of s.trains; track tr.trainId) {
                          <span class="chip">{{ tr.trainName }}</span>
                        }
                      </div>
                    }
                  </td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn-icon view" (click)="openViewModal(s)">View</button>
                      <button type="button" class="btn-icon edit" (click)="openEditModal(s)">Edit</button>
                      <button type="button" class="btn-icon delete" (click)="deleteTarget.set(s)">Delete</button>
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
      <div class="modal-backdrop" (click)="formModalOpen.set(false)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">{{ editingId() ? 'Edit Station #' + editingId() : 'Add New Station' }}</h3>
            <button type="button" class="modal-close" (click)="formModalOpen.set(false)">×</button>
          </div>
          <form (ngSubmit)="saveStation()">
            <div class="modal-body">
              @if (formError()) {
                <div class="badge badge-cancelled" style="display: block; padding: 10px 14px; border-radius: 8px; margin-bottom: 14px;">
                  {{ formError() }}
                </div>
              }
              <div class="form-grid">
                <div class="form-field">
                  <label>Station Name * (Independent)</label>
                  <input type="text" [(ngModel)]="form.stationName" name="stationName" placeholder="e.g. Howrah Junction" required />
                </div>
                <div class="form-field">
                  <label>Station Location * (Independent)</label>
                  <input type="text" [(ngModel)]="form.stationLocation" name="stationLocation" placeholder="e.g. West Bank Hooghly Terminal" required />
                </div>
                <div class="form-field">
                  <label>City *</label>
                  <input type="text" [(ngModel)]="form.city" name="city" required />
                </div>
                <div class="form-field">
                  <label>State *</label>
                  <input type="text" [(ngModel)]="form.state" name="state" required />
                </div>
                <div class="form-field col-span-2">
                  <label>Station Facilities (Multivalued)</label>
                  <app-chip-editor
                    [values]="form.facilities"
                    (valuesChange)="form.facilities = $event"
                    placeholder="e.g. Wi-Fi, Escalators, Food Plaza, Executive Lounge"
                    emptyHint="Optional — add one or more station facilities."
                    chipClass="emerald"
                  />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="formModalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : (editingId() ? 'Save Station' : 'Create Station') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Modal (Quick Manage Facilities) -->
    @if (viewingStation(); as s) {
      <div class="modal-backdrop" (click)="viewingStation.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Station #{{ s.stationId }} — {{ s.stationName }}</h3>
            <button type="button" class="modal-close" (click)="viewingStation.set(null)">×</button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div>
                <div class="detail-item-label">Station Name</div>
                <div class="detail-item-value">{{ s.stationName }}</div>
              </div>
              <div>
                <div class="detail-item-label">Station Location</div>
                <div class="detail-item-value">{{ s.stationLocation }}</div>
              </div>
              <div>
                <div class="detail-item-label">City</div>
                <div class="detail-item-value">{{ s.city }}</div>
              </div>
              <div>
                <div class="detail-item-label">State</div>
                <div class="detail-item-value">{{ s.state }}</div>
              </div>
            </div>

            <div class="section-divider" style="margin: 18px 0 12px;">Quick Manage Station Facilities</div>
            <div class="chip-list" style="margin-bottom: 10px;">
              @for (fac of s.facilities; track fac) {
                <span class="chip emerald">
                  {{ fac }}
                  <button type="button" class="chip-remove" (click)="quickRemoveFacility(s.stationId, fac)" title="Remove facility">×</button>
                </span>
              }
              @if (s.facilities.length === 0) {
                <span class="subtext">No facilities registered yet.</span>
              }
            </div>
            <div style="display: flex; gap: 8px;">
              <input type="text" [(ngModel)]="quickFacility" placeholder="Add facility (e.g. Cloak Room)..." style="flex:1; padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;" />
              <button type="button" class="btn btn-secondary btn-sm" (click)="quickAddFacility(s.stationId)">+ Add Facility</button>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="viewingStation.set(null)">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="deleteTarget() !== null"
      title="Delete Station"
      [message]="'Delete station ' + (deleteTarget()?.stationName ?? '') + ' (#' + (deleteTarget()?.stationId ?? '') + ')?'"
      [busy]="deleting()"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `
})
export class StationsPageComponent implements OnInit {
  private readonly stationService = inject(StationService);
  private readonly notifications = inject(NotificationService);

  readonly stations = signal<Station[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');

  readonly formModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal<string | null>(null);
  readonly viewingStation = signal<Station | null>(null);
  readonly deleteTarget = signal<Station | null>(null);

  form: StationRequest = this.blankForm();
  quickFacility = '';

  ngOnInit(): void {
    this.loadStations();
  }

  loadStations(): void {
    this.loading.set(true);
    this.stationService.getAll(this.searchTerm()).subscribe({
      next: (list) => {
        this.stations.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to fetch stations.'));
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadStations();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadStations();
  }

  openAddModal(): void {
    this.editingId.set(null);
    this.form = this.blankForm();
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openEditModal(s: Station): void {
    this.editingId.set(s.stationId);
    this.form = {
      stationName: s.stationName,
      stationLocation: s.stationLocation,
      city: s.city,
      state: s.state,
      facilities: [...s.facilities]
    };
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openViewModal(s: Station): void {
    this.quickFacility = '';
    this.viewingStation.set(s);
  }

  saveStation(): void {
    if (!this.form.stationName.trim() || !this.form.stationLocation.trim() || !this.form.city.trim() || !this.form.state.trim()) {
      this.formError.set('Station name, location, city, and state are required.');
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ = id ? this.stationService.update(id, this.form) : this.stationService.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.notifications.success(id ? 'Station updated successfully.' : 'Station created successfully.');
        this.loadStations();
      },
      error: (err) => {
        this.saving.set(false);
        const msg = extractErrorMessage(err);
        this.formError.set(msg);
        this.notifications.error(msg);
      }
    });
  }

  confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;
    this.deleting.set(true);
    this.stationService.delete(target.stationId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.success(`Station #${target.stationId} deleted.`);
        this.loadStations();
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.error(extractErrorMessage(err));
      }
    });
  }

  quickAddFacility(id: number): void {
    const val = this.quickFacility.trim();
    if (!val) return;
    this.stationService.addFacility(id, val).subscribe({
      next: (updated) => {
        this.quickFacility = '';
        this.viewingStation.set(updated);
        this.notifications.success('Facility added to station.');
        this.loadStations();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickRemoveFacility(id: number, facility: string): void {
    this.stationService.removeFacility(id, facility).subscribe({
      next: (updated) => {
        this.viewingStation.set(updated);
        this.notifications.success('Facility removed from station.');
        this.loadStations();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  private blankForm(): StationRequest {
    return {
      stationName: '',
      stationLocation: '',
      city: '',
      state: '',
      facilities: []
    };
  }
}
