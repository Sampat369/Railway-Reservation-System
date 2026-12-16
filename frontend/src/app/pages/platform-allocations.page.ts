import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  PlatformAllocation,
  PlatformAllocationRequest,
  Station,
  Ticket
} from '../models/railway.models';
import { PlatformAllocationService } from '../services/platform-allocation.service';
import { StationService } from '../services/station.service';
import { TicketService } from '../services/ticket.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-platform-allocations-page',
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
            placeholder="Search by Allocation ID, station name, city, or date..."
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
        @if (searchTerm()) {
          <button type="button" class="btn btn-secondary btn-sm" (click)="clearSearch()">Clear</button>
        }
      </div>
      <button type="button" class="btn btn-primary" (click)="openAddModal()">+ Create Platform Allocation</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Platform Allocations ({{ allocations().length }})</h3>
        <span class="subtext">Station 1:N Platform_Allocation • Ticket N:1 Platform_Allocation</span>
      </div>

      @if (loading()) {
        <app-loading-state label="Loading platform allocations..." />
      } @else if (allocations().length === 0) {
        <div class="empty-state">
          <h3>No platform allocations found</h3>
          <p>Create a platform allocation for a station and associate tickets.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Allocation ID</th>
                <th>Station</th>
                <th>Allocated Date</th>
                <th>Arrival Time</th>
                <th>Departure Time</th>
                <th>Associated Tickets</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (pa of allocations(); track pa.allocationId) {
                <tr>
                  <td class="tabular-nums"><strong>#{{ pa.allocationId }}</strong></td>
                  <td>
                    <div><strong>{{ pa.stationName }}</strong></div>
                    <div class="subtext">{{ pa.stationCity }} (Station #{{ pa.stationId }})</div>
                  </td>
                  <td class="tabular-nums">{{ pa.allocatedDate }}</td>
                  <td class="tabular-nums">{{ formatTime(pa.arrivalTime) }}</td>
                  <td class="tabular-nums">{{ formatTime(pa.departureTime) }}</td>
                  <td>
                    @if (pa.tickets.length === 0) {
                      <span class="subtext">No tickets linked</span>
                    } @else {
                      <div class="chip-list">
                        @for (tk of pa.tickets; track tk.ticketId) {
                          <span class="chip">Ticket #{{ tk.ticketId }} ({{ tk.seatNumber }})</span>
                        }
                      </div>
                    }
                  </td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn-icon view" (click)="openViewModal(pa)">View</button>
                      <button type="button" class="btn-icon edit" (click)="openEditModal(pa)">Edit</button>
                      <button type="button" class="btn-icon delete" (click)="deleteTarget.set(pa)">Delete</button>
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
            <h3 class="modal-title">{{ editingId() ? 'Edit Allocation #' + editingId() : 'Create Platform Allocation' }}</h3>
            <button type="button" class="modal-close" (click)="formModalOpen.set(false)">×</button>
          </div>
          <form (ngSubmit)="saveAllocation()">
            <div class="modal-body">
              @if (formError()) {
                <div class="badge badge-cancelled" style="display: block; padding: 10px 14px; border-radius: 8px; margin-bottom: 14px;">
                  {{ formError() }}
                </div>
              }
              <div class="form-grid">
                <div class="form-field">
                  <label>Select Station *</label>
                  <select [(ngModel)]="form.stationId" name="stationId" required>
                    <option [ngValue]="0" disabled>-- Select Station --</option>
                    @for (st of stations(); track st.stationId) {
                      <option [ngValue]="st.stationId">#{{ st.stationId }} — {{ st.stationName }} ({{ st.city }})</option>
                    }
                  </select>
                </div>

                <div class="form-field">
                  <label>Allocated Date *</label>
                  <input type="date" [(ngModel)]="form.allocatedDate" name="allocatedDate" required />
                </div>

                <div class="form-field">
                  <label>Arrival Time *</label>
                  <input type="time" [(ngModel)]="form.arrivalTime" name="arrivalTime" required />
                </div>

                <div class="form-field">
                  <label>Departure Time *</label>
                  <input type="time" [(ngModel)]="form.departureTime" name="departureTime" required />
                </div>
              </div>

              <div class="section-divider" style="margin: 18px 0 12px;">Associate Tickets with Allocation</div>
              @if (allTickets().length === 0) {
                <p class="subtext">No tickets created yet.</p>
              } @else {
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; max-height: 220px; overflow-y: auto;">
                  @for (tk of allTickets(); track tk.ticketId) {
                    <label style="display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px; border: 1px solid var(--border); border-radius: 8px; cursor: pointer; font-size: 13px;">
                      <input
                        type="checkbox"
                        [checked]="isTicketSelected(tk.ticketId)"
                        (change)="toggleTicket(tk.ticketId)"
                        style="margin-top: 2px;"
                      />
                      <span>
                        <strong>Ticket #{{ tk.ticketId }}</strong> ({{ tk.seatNumber }})
                        <span class="subtext" style="display: block;">{{ tk.trainName }} • Booking #{{ tk.bookingId }}</span>
                      </span>
                    </label>
                  }
                </div>
              }
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="formModalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : (editingId() ? 'Save Allocation' : 'Create Allocation') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Modal (Quick Associate / Dissociate Tickets) -->
    @if (viewingAllocation(); as pa) {
      <div class="modal-backdrop" (click)="viewingAllocation.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Platform Allocation #{{ pa.allocationId }}</h3>
            <button type="button" class="modal-close" (click)="viewingAllocation.set(null)">×</button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div>
                <div class="detail-item-label">Station</div>
                <div class="detail-item-value">{{ pa.stationName }} ({{ pa.stationCity }})</div>
              </div>
              <div>
                <div class="detail-item-label">Allocated Date</div>
                <div class="detail-item-value tabular-nums">{{ pa.allocatedDate }}</div>
              </div>
              <div>
                <div class="detail-item-label">Arrival Time</div>
                <div class="detail-item-value tabular-nums">{{ formatTime(pa.arrivalTime) }}</div>
              </div>
              <div>
                <div class="detail-item-label">Departure Time</div>
                <div class="detail-item-value tabular-nums">{{ formatTime(pa.departureTime) }}</div>
              </div>
            </div>

            <div class="section-divider" style="margin: 18px 0 12px;">Associated Tickets</div>
            <div class="chip-list" style="margin-bottom: 12px;">
              @for (tk of pa.tickets; track tk.ticketId) {
                <span class="chip">
                  #{{ tk.ticketId }} • {{ tk.seatNumber }} ({{ tk.trainName }})
                  <button type="button" class="chip-remove" (click)="quickDissociateTicket(pa.allocationId, tk.ticketId)" title="Unlink ticket">×</button>
                </span>
              }
              @if (pa.tickets.length === 0) {
                <span class="subtext">No tickets currently linked to this allocation.</span>
              }
            </div>

            <div style="display: flex; gap: 8px;">
              <select [(ngModel)]="quickTicketId" style="flex:1; padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;">
                <option [ngValue]="0" disabled>-- Select ticket to associate --</option>
                @for (tk of availableTicketsFor(pa); track tk.ticketId) {
                  <option [ngValue]="tk.ticketId">
                    Ticket #{{ tk.ticketId }} ({{ tk.seatNumber }}) — {{ tk.trainName }} / Booking #{{ tk.bookingId }}
                  </option>
                }
              </select>
              <button type="button" class="btn btn-secondary btn-sm" [disabled]="!quickTicketId" (click)="quickAssociateTicket(pa.allocationId)">
                + Link Ticket
              </button>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="viewingAllocation.set(null)">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="deleteTarget() !== null"
      title="Delete Platform Allocation"
      [message]="'Delete allocation #' + (deleteTarget()?.allocationId ?? '') + ' at ' + (deleteTarget()?.stationName ?? '') + '? Linked tickets will be unallocated (not deleted).'"
      [busy]="deleting()"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `
})
export class PlatformAllocationsPageComponent implements OnInit {
  private readonly allocationService = inject(PlatformAllocationService);
  private readonly stationService = inject(StationService);
  private readonly ticketService = inject(TicketService);
  private readonly notifications = inject(NotificationService);

  readonly allocations = signal<PlatformAllocation[]>([]);
  readonly stations = signal<Station[]>([]);
  readonly allTickets = signal<Ticket[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');

  readonly formModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal<string | null>(null);
  readonly viewingAllocation = signal<PlatformAllocation | null>(null);
  readonly deleteTarget = signal<PlatformAllocation | null>(null);

  form: PlatformAllocationRequest = this.blankForm();
  quickTicketId = 0;

  ngOnInit(): void {
    this.loadAllocations();
    this.loadLookups();
  }

  loadAllocations(): void {
    this.loading.set(true);
    this.allocationService.getAll(this.searchTerm()).subscribe({
      next: (list) => {
        this.allocations.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to fetch platform allocations.'));
      }
    });
  }

  loadLookups(): void {
    this.stationService.getAll().subscribe({ next: (s) => this.stations.set(s), error: () => {} });
    this.ticketService.getAll().subscribe({ next: (t) => this.allTickets.set(t), error: () => {} });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadAllocations();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadAllocations();
  }

  openAddModal(): void {
    this.loadLookups();
    this.editingId.set(null);
    this.form = this.blankForm();
    if (this.stations().length > 0) this.form.stationId = this.stations()[0].stationId;
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openEditModal(pa: PlatformAllocation): void {
    this.loadLookups();
    this.editingId.set(pa.allocationId);
    this.form = {
      stationId: pa.stationId,
      arrivalTime: this.formatTime(pa.arrivalTime),
      departureTime: this.formatTime(pa.departureTime),
      allocatedDate: pa.allocatedDate,
      ticketIds: pa.tickets.map((t) => t.ticketId)
    };
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openViewModal(pa: PlatformAllocation): void {
    this.loadLookups();
    this.quickTicketId = 0;
    this.viewingAllocation.set(pa);
  }

  isTicketSelected(ticketId: number): boolean {
    return this.form.ticketIds.includes(ticketId);
  }

  toggleTicket(ticketId: number): void {
    if (this.isTicketSelected(ticketId)) {
      this.form.ticketIds = this.form.ticketIds.filter((id) => id !== ticketId);
    } else {
      this.form.ticketIds = [...this.form.ticketIds, ticketId];
    }
  }

  availableTicketsFor(pa: PlatformAllocation): Ticket[] {
    const linked = new Set(pa.tickets.map((t) => t.ticketId));
    return this.allTickets().filter((t) => !linked.has(t.ticketId));
  }

  saveAllocation(): void {
    if (!this.form.stationId || !this.form.allocatedDate || !this.form.arrivalTime || !this.form.departureTime) {
      this.formError.set('Station, allocated date, arrival time, and departure time are required.');
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ = id ? this.allocationService.update(id, this.form) : this.allocationService.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.notifications.success(id ? 'Platform allocation updated.' : 'Platform allocation created.');
        this.loadAllocations();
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
    this.allocationService.delete(target.allocationId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.success(`Platform allocation #${target.allocationId} deleted.`);
        this.loadAllocations();
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.error(extractErrorMessage(err));
      }
    });
  }

  quickAssociateTicket(allocationId: number): void {
    if (!this.quickTicketId) return;
    this.allocationService.associateTicket(allocationId, this.quickTicketId).subscribe({
      next: (updated) => {
        this.quickTicketId = 0;
        this.viewingAllocation.set(updated);
        this.notifications.success('Ticket associated with allocation.');
        this.loadAllocations();
        this.loadLookups();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickDissociateTicket(allocationId: number, ticketId: number): void {
    this.allocationService.dissociateTicket(allocationId, ticketId).subscribe({
      next: (updated) => {
        this.viewingAllocation.set(updated);
        this.notifications.success('Ticket dissociated from allocation.');
        this.loadAllocations();
        this.loadLookups();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  formatTime(t: string): string {
    return t ? t.slice(0, 5) : '';
  }

  private blankForm(): PlatformAllocationRequest {
    const today = new Date().toISOString().slice(0, 10);
    return {
      stationId: 0,
      arrivalTime: '09:00',
      departureTime: '09:15',
      allocatedDate: today,
      ticketIds: []
    };
  }
}
