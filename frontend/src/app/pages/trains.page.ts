import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Station, Train, TrainRequest } from '../models/railway.models';
import { TrainService } from '../services/train.service';
import { StationService } from '../services/station.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-trains-page',
  standalone: true,
  imports: [FormsModule, ConfirmDialogComponent, LoadingStateComponent],
  template: `
    <div class="page-header-row">
      <div class="search-toolbar">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="Search by Train ID, name, type, or stop station..."
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
        @if (searchTerm()) {
          <button type="button" class="btn btn-secondary btn-sm" (click)="clearSearch()">Clear</button>
        }
      </div>
      <button type="button" class="btn btn-primary" (click)="openAddModal()">+ Add Train</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Fleet & Train Routes ({{ trains().length }})</h3>
        <span class="subtext">Includes Train M:N Station (STOPS_AT) assignments</span>
      </div>

      @if (loading()) {
        <app-loading-state label="Loading trains..." />
      } @else if (trains().length === 0) {
        <div class="empty-state">
          <h3>No trains found</h3>
          <p>Add a train or adjust your search criteria.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Train ID</th>
                <th>Train Name</th>
                <th>Train Type</th>
                <th>Total Coaches</th>
                <th>Station Stops (M:N)</th>
                <th>Tickets</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (t of trains(); track t.trainId) {
                <tr>
                  <td class="tabular-nums"><strong>#{{ t.trainId }}</strong></td>
                  <td><strong>{{ t.trainName }}</strong></td>
                  <td><span class="badge badge-rac">{{ t.trainType }}</span></td>
                  <td class="tabular-nums">{{ t.totalCoaches }} coaches</td>
                  <td>
                    @if (t.stations.length === 0) {
                      <span class="subtext">No stations assigned</span>
                    } @else {
                      <div class="chip-list">
                        @for (s of t.stations; track s.stationId) {
                          <span class="chip">{{ s.stationName }} ({{ s.city }})</span>
                        }
                      </div>
                    }
                  </td>
                  <td class="tabular-nums">{{ t.ticketCount }}</td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn-icon view" (click)="openViewModal(t)">View</button>
                      <button type="button" class="btn-icon edit" (click)="openEditModal(t)">Edit</button>
                      <button type="button" class="btn-icon delete" (click)="deleteTarget.set(t)">Delete</button>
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
            <h3 class="modal-title">{{ editingId() ? 'Edit Train #' + editingId() : 'Add New Train' }}</h3>
            <button type="button" class="modal-close" (click)="formModalOpen.set(false)">×</button>
          </div>
          <form (ngSubmit)="saveTrain()">
            <div class="modal-body">
              @if (formError()) {
                <div class="badge badge-cancelled" style="display: block; padding: 10px 14px; border-radius: 8px; margin-bottom: 14px;">
                  {{ formError() }}
                </div>
              }
              <div class="form-grid-3">
                <div class="form-field col-span-2">
                  <label>Train Name *</label>
                  <input type="text" [(ngModel)]="form.trainName" name="trainName" placeholder="e.g. Vande Bharat 20608" required />
                </div>
                <div class="form-field">
                  <label>Total Coaches *</label>
                  <input type="number" min="1" [(ngModel)]="form.totalCoaches" name="totalCoaches" required />
                </div>
                <div class="form-field col-span-3">
                  <label>Train Type *</label>
                  <select [(ngModel)]="form.trainType" name="trainType" required>
                    <option value="Express">Express</option>
                    <option value="Superfast">Superfast</option>
                    <option value="Shatabdi">Shatabdi</option>
                    <option value="Rajdhani">Rajdhani</option>
                    <option value="Vande Bharat">Vande Bharat</option>
                    <option value="Duronto">Duronto</option>
                    <option value="Passenger">Passenger</option>
                  </select>
                </div>
              </div>

              <div class="section-divider" style="margin: 18px 0 12px;">Assign Station Stops (Train M:N Station)</div>
              @if (allStations().length === 0) {
                <p class="subtext">No stations available yet.</p>
              } @else {
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px;">
                  @for (st of allStations(); track st.stationId) {
                    <label style="display: flex; align-items: center; gap: 8px; padding: 8px 10px; border: 1px solid var(--border); border-radius: 8px; cursor: pointer; font-size: 13px;">
                      <input
                        type="checkbox"
                        [checked]="isStationSelected(st.stationId)"
                        (change)="toggleStation(st.stationId)"
                      />
                      <span><strong>{{ st.stationName }}</strong> <span class="subtext">({{ st.city }})</span></span>
                    </label>
                  }
                </div>
              }
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="formModalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : (editingId() ? 'Save Train' : 'Create Train') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Modal (Quick Manage Station Assignments) -->
    @if (viewingTrain(); as t) {
      <div class="modal-backdrop" (click)="viewingTrain.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Train #{{ t.trainId }} — {{ t.trainName }}</h3>
            <button type="button" class="modal-close" (click)="viewingTrain.set(null)">×</button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div>
                <div class="detail-item-label">Train Name</div>
                <div class="detail-item-value">{{ t.trainName }}</div>
              </div>
              <div>
                <div class="detail-item-label">Train Type</div>
                <div class="detail-item-value">{{ t.trainType }}</div>
              </div>
              <div>
                <div class="detail-item-label">Total Coaches</div>
                <div class="detail-item-value tabular-nums">{{ t.totalCoaches }}</div>
              </div>
              <div>
                <div class="detail-item-label">Assigned Tickets</div>
                <div class="detail-item-value tabular-nums">{{ t.ticketCount }}</div>
              </div>
            </div>

            <div class="section-divider" style="margin: 18px 0 12px;">Station Stops (STOPS_AT)</div>
            <div class="chip-list" style="margin-bottom: 12px;">
              @for (st of t.stations; track st.stationId) {
                <span class="chip">
                  {{ st.stationName }} ({{ st.city }})
                  <button type="button" class="chip-remove" (click)="quickRemoveStation(t.trainId, st.stationId)" title="Remove station stop">×</button>
                </span>
              }
              @if (t.stations.length === 0) {
                <span class="subtext">No station stops assigned yet.</span>
              }
            </div>
            <div style="display: flex; gap: 8px;">
              <select [(ngModel)]="quickStationId" style="flex:1; padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;">
                <option [ngValue]="0" disabled>-- Select station to assign --</option>
                @for (st of availableStationsFor(t); track st.stationId) {
                  <option [ngValue]="st.stationId">{{ st.stationName }} ({{ st.city }})</option>
                }
              </select>
              <button type="button" class="btn btn-secondary btn-sm" [disabled]="!quickStationId" (click)="quickAssignStation(t.trainId)">
                + Assign Stop
              </button>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="viewingTrain.set(null)">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="deleteTarget() !== null"
      title="Delete Train"
      [message]="'Delete train ' + (deleteTarget()?.trainName ?? '') + ' (#' + (deleteTarget()?.trainId ?? '') + ')?'"
      [busy]="deleting()"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `
})
export class TrainsPageComponent implements OnInit {
  private readonly trainService = inject(TrainService);
  private readonly stationService = inject(StationService);
  private readonly notifications = inject(NotificationService);

  readonly trains = signal<Train[]>([]);
  readonly allStations = signal<Station[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');

  readonly formModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal<string | null>(null);
  readonly viewingTrain = signal<Train | null>(null);
  readonly deleteTarget = signal<Train | null>(null);

  form: TrainRequest = this.blankForm();
  quickStationId = 0;

  ngOnInit(): void {
    this.loadTrains();
    this.loadStations();
  }

  loadTrains(): void {
    this.loading.set(true);
    this.trainService.getAll(this.searchTerm()).subscribe({
      next: (list) => {
        this.trains.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to fetch trains.'));
      }
    });
  }

  loadStations(): void {
    this.stationService.getAll().subscribe({
      next: (list) => this.allStations.set(list),
      error: () => {}
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadTrains();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadTrains();
  }

  openAddModal(): void {
    this.loadStations();
    this.editingId.set(null);
    this.form = this.blankForm();
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openEditModal(t: Train): void {
    this.loadStations();
    this.editingId.set(t.trainId);
    this.form = {
      trainName: t.trainName,
      trainType: t.trainType,
      totalCoaches: t.totalCoaches,
      stationIds: t.stations.map((s) => s.stationId)
    };
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openViewModal(t: Train): void {
    this.loadStations();
    this.quickStationId = 0;
    this.viewingTrain.set(t);
  }

  isStationSelected(stationId: number): boolean {
    return this.form.stationIds.includes(stationId);
  }

  toggleStation(stationId: number): void {
    if (this.isStationSelected(stationId)) {
      this.form.stationIds = this.form.stationIds.filter((id) => id !== stationId);
    } else {
      this.form.stationIds = [...this.form.stationIds, stationId];
    }
  }

  availableStationsFor(t: Train): Station[] {
    const assigned = new Set(t.stations.map((s) => s.stationId));
    return this.allStations().filter((s) => !assigned.has(s.stationId));
  }

  saveTrain(): void {
    if (!this.form.trainName.trim() || !this.form.trainType.trim() || !this.form.totalCoaches || this.form.totalCoaches < 1) {
      this.formError.set('Train name, type, and total coaches (>= 1) are required.');
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ = id ? this.trainService.update(id, this.form) : this.trainService.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.notifications.success(id ? 'Train updated successfully.' : 'Train created successfully.');
        this.loadTrains();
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
    this.trainService.delete(target.trainId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.success(`Train #${target.trainId} deleted.`);
        this.loadTrains();
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.error(extractErrorMessage(err));
      }
    });
  }

  quickAssignStation(trainId: number): void {
    if (!this.quickStationId) return;
    this.trainService.assignStation(trainId, this.quickStationId).subscribe({
      next: (updated) => {
        this.quickStationId = 0;
        this.viewingTrain.set(updated);
        this.notifications.success('Station stop assigned to train.');
        this.loadTrains();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickRemoveStation(trainId: number, stationId: number): void {
    this.trainService.removeStation(trainId, stationId).subscribe({
      next: (updated) => {
        this.viewingTrain.set(updated);
        this.notifications.success('Station stop removed from train.');
        this.loadTrains();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  private blankForm(): TrainRequest {
    return {
      trainName: '',
      trainType: 'Express',
      totalCoaches: 18,
      stationIds: []
    };
  }
}
