import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Booking, PlatformAllocation, Ticket, TicketRequest, Train } from '../models/railway.models';
import { TicketService } from '../services/ticket.service';
import { BookingService } from '../services/booking.service';
import { TrainService } from '../services/train.service';
import { PlatformAllocationService } from '../services/platform-allocation.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { ChipEditorComponent } from '../components/chip-editor.component';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-tickets-page',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, ConfirmDialogComponent, ChipEditorComponent, LoadingStateComponent],
  template: `
    <div class="page-header-row">
      <div class="search-toolbar">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="Search by Ticket ID, PNR, seat number, train, or status..."
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
        @if (searchTerm()) {
          <button type="button" class="btn btn-secondary btn-sm" (click)="clearSearch()">Clear</button>
        }
      </div>
      <button type="button" class="btn btn-primary" (click)="openAddModal()">+ Generate Ticket</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Tickets & PNR Registry ({{ tickets().length }})</h3>
        <span class="subtext">Supports multivalued PNR entries via ticket_pnr and Platform Allocation mapping</span>
      </div>

      @if (loading()) {
        <app-loading-state label="Loading tickets..." />
      } @else if (tickets().length === 0) {
        <div class="empty-state">
          <h3>No tickets found</h3>
          <p>Generate a ticket for an existing booking or adjust your search query.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>PNR Values (Multivalued)</th>
                <th>Booking & Passenger</th>
                <th>Assigned Train</th>
                <th>Seat</th>
                <th>Fare</th>
                <th>Platform Allocation</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (t of tickets(); track t.ticketId) {
                <tr>
                  <td class="tabular-nums"><strong>#{{ t.ticketId }}</strong></td>
                  <td>
                    <div class="chip-list">
                      @for (pnr of t.pnrs; track pnr) {
                        <span class="chip tabular-nums">{{ pnr }}</span>
                      }
                    </div>
                  </td>
                  <td>
                    <div><strong>Booking #{{ t.bookingId }}</strong></div>
                    <div class="subtext">{{ t.passengerName }}</div>
                  </td>
                  <td>
                    <div><strong>{{ t.trainName }}</strong></div>
                    <div class="subtext">{{ t.trainType }}</div>
                  </td>
                  <td class="tabular-nums"><strong>{{ t.seatNumber }}</strong></td>
                  <td class="tabular-nums">{{ t.fare | currency:'INR':'symbol':'1.2-2' }}</td>
                  <td>
                    @if (t.allocationId) {
                      <div><strong>#{{ t.allocationId }} • {{ t.allocationStationName }}</strong></div>
                      <div class="subtext tabular-nums">{{ t.allocationDate }} ({{ formatTime(t.allocationArrivalTime) }}–{{ formatTime(t.allocationDepartureTime) }})</div>
                    } @else {
                      <span class="subtext">Unallocated</span>
                    }
                  </td>
                  <td><span [class]="statusBadgeClass(t.status)">{{ t.status }}</span></td>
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
            <h3 class="modal-title">{{ editingId() ? 'Edit Ticket #' + editingId() : 'Generate New Ticket' }}</h3>
            <button type="button" class="modal-close" (click)="formModalOpen.set(false)">×</button>
          </div>
          <form (ngSubmit)="saveTicket()">
            <div class="modal-body">
              @if (formError()) {
                <div class="badge badge-cancelled" style="display: block; padding: 10px 14px; border-radius: 8px; margin-bottom: 14px;">
                  {{ formError() }}
                </div>
              }
              <div class="form-grid">
                <div class="form-field">
                  <label>Select Booking *</label>
                  <select [(ngModel)]="form.bookingId" name="bookingId" required>
                    <option [ngValue]="0" disabled>-- Select Booking --</option>
                    @for (b of bookings(); track b.bookingId) {
                      <option [ngValue]="b.bookingId">#{{ b.bookingId }} — {{ b.passengerName }} ({{ b.journeyDate }})</option>
                    }
                  </select>
                </div>

                <div class="form-field">
                  <label>Assign Train *</label>
                  <select [(ngModel)]="form.trainId" name="trainId" required>
                    <option [ngValue]="0" disabled>-- Select Train --</option>
                    @for (tr of trains(); track tr.trainId) {
                      <option [ngValue]="tr.trainId">#{{ tr.trainId }} — {{ tr.trainName }} ({{ tr.trainType }})</option>
                    }
                  </select>
                </div>

                <div class="form-field">
                  <label>Seat Number *</label>
                  <input type="text" [(ngModel)]="form.seatNumber" name="seatNumber" placeholder="e.g. B2-44" required />
                </div>

                <div class="form-field">
                  <label>Fare (INR) *</label>
                  <input type="number" step="0.01" min="0" [(ngModel)]="form.fare" name="fare" required />
                </div>

                <div class="form-field">
                  <label>Ticket Status *</label>
                  <select [(ngModel)]="form.status" name="status" required>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="RAC">RAC</option>
                    <option value="WAITLISTED">WAITLISTED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>

                <div class="form-field">
                  <label>Platform Allocation (Optional)</label>
                  <select [(ngModel)]="form.allocationId" name="allocationId">
                    <option [ngValue]="null">— None / Assign later —</option>
                    @for (pa of allocations(); track pa.allocationId) {
                      <option [ngValue]="pa.allocationId">
                        #{{ pa.allocationId }} — {{ pa.stationName }} ({{ pa.allocatedDate }} {{ formatTime(pa.arrivalTime) }})
                      </option>
                    }
                  </select>
                </div>

                <div class="form-field col-span-2">
                  <label>PNR Values * (Multivalued)</label>
                  <app-chip-editor
                    [values]="form.pnrs"
                    (valuesChange)="form.pnrs = $event"
                    placeholder="Enter 10-digit or alphanumeric PNR and click + Add"
                    emptyHint="Add at least one unique PNR value."
                    [uppercase]="true"
                  />
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="formModalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : (editingId() ? 'Save Ticket' : 'Generate Ticket') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Modal (Quick Manage PNRs) -->
    @if (viewingTicket(); as t) {
      <div class="modal-backdrop" (click)="viewingTicket.set(null)">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Ticket #{{ t.ticketId }} Details</h3>
            <button type="button" class="modal-close" (click)="viewingTicket.set(null)">×</button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div>
                <div class="detail-item-label">Booking</div>
                <div class="detail-item-value">#{{ t.bookingId }} ({{ t.passengerName }})</div>
              </div>
              <div>
                <div class="detail-item-label">Status</div>
                <div class="detail-item-value"><span [class]="statusBadgeClass(t.status)">{{ t.status }}</span></div>
              </div>
              <div>
                <div class="detail-item-label">Assigned Train</div>
                <div class="detail-item-value">{{ t.trainName }} ({{ t.trainType }})</div>
              </div>
              <div>
                <div class="detail-item-label">Seat & Fare</div>
                <div class="detail-item-value tabular-nums">{{ t.seatNumber }} • {{ t.fare | currency:'INR':'symbol':'1.2-2' }}</div>
              </div>
              <div class="col-span-2">
                <div class="detail-item-label">Platform Allocation</div>
                <div class="detail-item-value">
                  @if (t.allocationId) {
                    #{{ t.allocationId }} — {{ t.allocationStationName }} on {{ t.allocationDate }} ({{ formatTime(t.allocationArrivalTime) }} to {{ formatTime(t.allocationDepartureTime) }})
                  } @else {
                    <span class="subtext">Not yet linked to a platform allocation.</span>
                  }
                </div>
              </div>
            </div>

            <div class="section-divider" style="margin: 18px 0 12px;">Quick Manage PNR Values</div>
            <div class="chip-list" style="margin-bottom: 10px;">
              @for (pnr of t.pnrs; track pnr) {
                <span class="chip tabular-nums">
                  {{ pnr }}
                  <button type="button" class="chip-remove" (click)="quickRemovePnr(t.ticketId, pnr)" title="Remove PNR">×</button>
                </span>
              }
            </div>
            <div style="display: flex; gap: 8px;">
              <input type="text" [(ngModel)]="quickPnr" placeholder="Add another PNR..." style="flex:1; padding: 7px 11px; border: 1px solid #cbd5e1; border-radius: 8px;" />
              <button type="button" class="btn btn-secondary btn-sm" (click)="quickAddPnr(t.ticketId)">+ Add PNR</button>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="viewingTicket.set(null)">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="deleteTarget() !== null"
      title="Delete Ticket"
      [message]="'Delete ticket #' + (deleteTarget()?.ticketId ?? '') + ' (Seat ' + (deleteTarget()?.seatNumber ?? '') + ')?'"
      [busy]="deleting()"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `
})
export class TicketsPageComponent implements OnInit {
  private readonly ticketService = inject(TicketService);
  private readonly bookingService = inject(BookingService);
  private readonly trainService = inject(TrainService);
  private readonly allocationService = inject(PlatformAllocationService);
  private readonly notifications = inject(NotificationService);

  readonly tickets = signal<Ticket[]>([]);
  readonly bookings = signal<Booking[]>([]);
  readonly trains = signal<Train[]>([]);
  readonly allocations = signal<PlatformAllocation[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');

  readonly formModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal<string | null>(null);
  readonly viewingTicket = signal<Ticket | null>(null);
  readonly deleteTarget = signal<Ticket | null>(null);

  form: TicketRequest = this.blankForm();
  quickPnr = '';

  ngOnInit(): void {
    this.loadTickets();
    this.loadLookups();
  }

  loadTickets(): void {
    this.loading.set(true);
    this.ticketService.getAll(this.searchTerm()).subscribe({
      next: (list) => {
        this.tickets.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to fetch tickets.'));
      }
    });
  }

  loadLookups(): void {
    this.bookingService.getAll().subscribe({ next: (b) => this.bookings.set(b), error: () => {} });
    this.trainService.getAll().subscribe({ next: (t) => this.trains.set(t), error: () => {} });
    this.allocationService.getAll().subscribe({ next: (a) => this.allocations.set(a), error: () => {} });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadTickets();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadTickets();
  }

  openAddModal(): void {
    this.loadLookups();
    this.editingId.set(null);
    this.form = this.blankForm();
    if (this.bookings().length > 0) this.form.bookingId = this.bookings()[0].bookingId;
    if (this.trains().length > 0) this.form.trainId = this.trains()[0].trainId;
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openEditModal(t: Ticket): void {
    this.loadLookups();
    this.editingId.set(t.ticketId);
    this.form = {
      bookingId: t.bookingId,
      trainId: t.trainId,
      allocationId: t.allocationId,
      pnrs: [...t.pnrs],
      seatNumber: t.seatNumber,
      fare: t.fare,
      status: t.status
    };
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openViewModal(t: Ticket): void {
    this.quickPnr = '';
    this.viewingTicket.set(t);
  }

  saveTicket(): void {
    if (!this.form.bookingId || !this.form.trainId || !this.form.seatNumber.trim()) {
      this.formError.set('Booking, Train, and Seat Number are required.');
      return;
    }
    if (this.form.pnrs.length === 0) {
      this.formError.set('At least one PNR value is required.');
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ = id ? this.ticketService.update(id, this.form) : this.ticketService.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.notifications.success(id ? 'Ticket updated successfully.' : 'Ticket generated successfully.');
        this.loadTickets();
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
    this.ticketService.delete(target.ticketId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.success(`Ticket #${target.ticketId} deleted.`);
        this.loadTickets();
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.error(extractErrorMessage(err));
      }
    });
  }

  quickAddPnr(id: number): void {
    const val = this.quickPnr.trim();
    if (!val) return;
    this.ticketService.addPnr(id, val).subscribe({
      next: (updated) => {
        this.quickPnr = '';
        this.viewingTicket.set(updated);
        this.notifications.success('PNR added to ticket.');
        this.loadTickets();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  quickRemovePnr(id: number, pnr: string): void {
    this.ticketService.removePnr(id, pnr).subscribe({
      next: (updated) => {
        this.viewingTicket.set(updated);
        this.notifications.success('PNR removed from ticket.');
        this.loadTickets();
      },
      error: (err) => this.notifications.error(extractErrorMessage(err))
    });
  }

  formatTime(t: string | null): string {
    return t ? t.slice(0, 5) : '';
  }

  statusBadgeClass(status: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'CONFIRMED') return 'badge badge-confirmed';
    if (s === 'RAC') return 'badge badge-rac';
    if (s === 'WAITLISTED') return 'badge badge-waitlisted';
    if (s === 'CANCELLED') return 'badge badge-cancelled';
    return 'badge badge-neutral';
  }

  private blankForm(): TicketRequest {
    return {
      bookingId: 0,
      trainId: 0,
      allocationId: null,
      pnrs: [],
      seatNumber: '',
      fare: 950,
      status: 'CONFIRMED'
    };
  }
}
