import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Booking, BookingRequest, Passenger } from '../models/railway.models';
import { BookingService } from '../services/booking.service';
import { PassengerService } from '../services/passenger.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { ConfirmDialogComponent } from '../components/confirm-dialog.component';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-bookings-page',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, ConfirmDialogComponent, LoadingStateComponent],
  template: `
    <div class="page-header-row">
      <div class="search-toolbar">
        <div class="search-box">
          <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="Search by Booking ID, passenger name, class, or status..."
            [ngModel]="searchTerm()"
            (ngModelChange)="onSearchChange($event)"
          />
        </div>
        @if (searchTerm()) {
          <button type="button" class="btn btn-secondary btn-sm" (click)="clearSearch()">Clear</button>
        }
      </div>
      <button type="button" class="btn btn-primary" (click)="openAddModal()">+ Create Booking</button>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Bookings ({{ bookings().length }})</h3>
        <span class="subtext">Journey_Duration is derived dynamically when ≥ 2 ticket platform timings exist</span>
      </div>

      @if (loading()) {
        <app-loading-state label="Loading bookings..." />
      } @else if (bookings().length === 0) {
        <div class="empty-state">
          <h3>No bookings found</h3>
          <p>Create a booking for an existing passenger to begin.</p>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Passenger</th>
                <th>Booking Date</th>
                <th>Journey Date</th>
                <th>Derived Duration</th>
                <th>Class</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (b of bookings(); track b.bookingId) {
                <tr>
                  <td class="tabular-nums"><strong>#{{ b.bookingId }}</strong></td>
                  <td>
                    <div><strong>{{ b.passengerName }}</strong></div>
                    <div class="subtext">Passenger #{{ b.passengerId }} • {{ b.ticketCount }} ticket(s)</div>
                  </td>
                  <td class="tabular-nums">{{ b.bookingDate }}</td>
                  <td class="tabular-nums">{{ b.journeyDate }}</td>
                  <td>
                    @if (b.journeyDuration) {
                      <span class="chip emerald">{{ b.journeyDuration }}</span>
                    } @else {
                      <span class="subtext">Insufficient timing</span>
                    }
                  </td>
                  <td>{{ b.bookingClass }}</td>
                  <td class="tabular-nums"><strong>{{ b.totalAmount | currency:'INR':'symbol':'1.2-2' }}</strong></td>
                  <td><span [class]="statusBadgeClass(b.status)">{{ b.status }}</span></td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn-icon view" (click)="viewingBooking.set(b)">View</button>
                      <button type="button" class="btn-icon edit" (click)="openEditModal(b)">Edit</button>
                      <button type="button" class="btn-icon delete" (click)="deleteTarget.set(b)">Delete</button>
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
            <h3 class="modal-title">{{ editingId() ? 'Edit Booking #' + editingId() : 'Create New Booking' }}</h3>
            <button type="button" class="modal-close" (click)="formModalOpen.set(false)">×</button>
          </div>
          <form (ngSubmit)="saveBooking()">
            <div class="modal-body">
              @if (formError()) {
                <div class="badge badge-cancelled" style="display: block; padding: 10px 14px; border-radius: 8px; margin-bottom: 14px;">
                  {{ formError() }}
                </div>
              }
              <div class="form-grid">
                <div class="form-field col-span-2">
                  <label>Select Passenger *</label>
                  <select [(ngModel)]="form.passengerId" name="passengerId" required>
                    <option [ngValue]="0" disabled>-- Select an existing passenger --</option>
                    @for (p of passengers(); track p.passengerId) {
                      <option [ngValue]="p.passengerId">#{{ p.passengerId }} — {{ p.fullName }} ({{ p.email }})</option>
                    }
                  </select>
                </div>

                <div class="form-field">
                  <label>Booking Date *</label>
                  <input type="date" [(ngModel)]="form.bookingDate" name="bookingDate" required />
                </div>
                <div class="form-field">
                  <label>Journey Date *</label>
                  <input type="date" [(ngModel)]="form.journeyDate" name="journeyDate" required />
                </div>

                <div class="form-field">
                  <label>Travel Class *</label>
                  <select [(ngModel)]="form.bookingClass" name="bookingClass" required>
                    <option value="Sleeper (SL)">Sleeper (SL)</option>
                    <option value="AC 3 Tier (3A)">AC 3 Tier (3A)</option>
                    <option value="AC 2 Tier (2A)">AC 2 Tier (2A)</option>
                    <option value="AC First Class (1A)">AC First Class (1A)</option>
                    <option value="Chair Car (CC)">Chair Car (CC)</option>
                    <option value="Executive Chair (EC)">Executive Chair (EC)</option>
                  </select>
                </div>

                <div class="form-field">
                  <label>Total Amount (INR) *</label>
                  <input type="number" step="0.01" min="0" [(ngModel)]="form.totalAmount" name="totalAmount" required />
                </div>

                <div class="form-field col-span-2">
                  <label>Booking Status *</label>
                  <select [(ngModel)]="form.status" name="status" required>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="WAITLISTED">WAITLISTED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="formModalOpen.set(false)">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="saving()">
                {{ saving() ? 'Saving...' : (editingId() ? 'Save Booking' : 'Create Booking') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }

    <!-- View Modal -->
    @if (viewingBooking(); as b) {
      <div class="modal-backdrop" (click)="viewingBooking.set(null)">
        <div class="modal-card narrow" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3 class="modal-title">Booking #{{ b.bookingId }} Details</h3>
            <button type="button" class="modal-close" (click)="viewingBooking.set(null)">×</button>
          </div>
          <div class="modal-body">
            <div class="detail-grid">
              <div>
                <div class="detail-item-label">Passenger</div>
                <div class="detail-item-value">{{ b.passengerName }} (#{{ b.passengerId }})</div>
              </div>
              <div>
                <div class="detail-item-label">Status</div>
                <div class="detail-item-value"><span [class]="statusBadgeClass(b.status)">{{ b.status }}</span></div>
              </div>
              <div>
                <div class="detail-item-label">Booking Date</div>
                <div class="detail-item-value tabular-nums">{{ b.bookingDate }}</div>
              </div>
              <div>
                <div class="detail-item-label">Journey Date</div>
                <div class="detail-item-value tabular-nums">{{ b.journeyDate }}</div>
              </div>
              <div>
                <div class="detail-item-label">Class</div>
                <div class="detail-item-value">{{ b.bookingClass }}</div>
              </div>
              <div>
                <div class="detail-item-label">Total Amount</div>
                <div class="detail-item-value tabular-nums">{{ b.totalAmount | currency:'INR':'symbol':'1.2-2' }}</div>
              </div>
              <div class="col-span-2">
                <div class="detail-item-label">Journey Duration (Derived Attribute)</div>
                <div class="detail-item-value">
                  @if (b.journeyDuration) {
                    <span class="chip emerald">{{ b.journeyDuration }} ({{ b.journeyDurationMinutes }} mins)</span>
                  } @else {
                    <span class="subtext">Not calculated — requires at least 2 tickets linked to distinct platform allocations with arrival/departure timings.</span>
                  }
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="viewingBooking.set(null)">Close</button>
          </div>
        </div>
      </div>
    }

    <app-confirm-dialog
      [open]="deleteTarget() !== null"
      title="Delete Booking"
      [message]="'Delete booking #' + (deleteTarget()?.bookingId ?? '') + ' and any generated tickets?'"
      [busy]="deleting()"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget.set(null)"
    />
  `
})
export class BookingsPageComponent implements OnInit {
  private readonly bookingService = inject(BookingService);
  private readonly passengerService = inject(PassengerService);
  private readonly notifications = inject(NotificationService);

  readonly bookings = signal<Booking[]>([]);
  readonly passengers = signal<Passenger[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly deleting = signal(false);
  readonly searchTerm = signal('');

  readonly formModalOpen = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly formError = signal<string | null>(null);
  readonly viewingBooking = signal<Booking | null>(null);
  readonly deleteTarget = signal<Booking | null>(null);

  form: BookingRequest = this.blankForm();

  ngOnInit(): void {
    this.loadBookings();
    this.loadPassengers();
  }

  loadBookings(): void {
    this.loading.set(true);
    this.bookingService.getAll(this.searchTerm()).subscribe({
      next: (list) => {
        this.bookings.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to fetch bookings.'));
      }
    });
  }

  loadPassengers(): void {
    this.passengerService.getAll().subscribe({
      next: (list) => this.passengers.set(list),
      error: () => {}
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.loadBookings();
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.loadBookings();
  }

  openAddModal(): void {
    this.loadPassengers();
    this.editingId.set(null);
    this.form = this.blankForm();
    if (this.passengers().length > 0) {
      this.form.passengerId = this.passengers()[0].passengerId;
    }
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  openEditModal(b: Booking): void {
    this.loadPassengers();
    this.editingId.set(b.bookingId);
    this.form = {
      passengerId: b.passengerId,
      bookingDate: b.bookingDate,
      journeyDate: b.journeyDate,
      bookingClass: b.bookingClass,
      totalAmount: b.totalAmount,
      status: b.status
    };
    this.formError.set(null);
    this.formModalOpen.set(true);
  }

  saveBooking(): void {
    if (!this.form.passengerId || this.form.passengerId <= 0) {
      this.formError.set('Please select a passenger.');
      return;
    }
    if (!this.form.bookingDate || !this.form.journeyDate) {
      this.formError.set('Booking date and journey date are required.');
      return;
    }
    if (this.form.journeyDate < this.form.bookingDate) {
      this.formError.set('Journey date cannot be earlier than booking date.');
      return;
    }

    this.saving.set(true);
    this.formError.set(null);
    const id = this.editingId();
    const request$ = id ? this.bookingService.update(id, this.form) : this.bookingService.create(this.form);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.formModalOpen.set(false);
        this.notifications.success(id ? 'Booking updated successfully.' : 'Booking created successfully.');
        this.loadBookings();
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
    this.bookingService.delete(target.bookingId).subscribe({
      next: () => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.success(`Booking #${target.bookingId} deleted.`);
        this.loadBookings();
      },
      error: (err) => {
        this.deleting.set(false);
        this.deleteTarget.set(null);
        this.notifications.error(extractErrorMessage(err));
      }
    });
  }

  statusBadgeClass(status: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'CONFIRMED') return 'badge badge-confirmed';
    if (s === 'PENDING') return 'badge badge-pending';
    if (s === 'WAITLISTED') return 'badge badge-waitlisted';
    if (s === 'CANCELLED') return 'badge badge-cancelled';
    return 'badge badge-neutral';
  }

  private blankForm(): BookingRequest {
    const today = new Date().toISOString().slice(0, 10);
    return {
      passengerId: 0,
      bookingDate: today,
      journeyDate: today,
      bookingClass: 'AC 3 Tier (3A)',
      totalAmount: 1200,
      status: 'CONFIRMED'
    };
  }
}
