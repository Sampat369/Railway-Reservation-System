import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../models/railway.models';
import { DashboardService } from '../services/dashboard.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../services/api.config';
import { LoadingStateComponent } from '../components/loading-state.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, LoadingStateComponent],
  template: `
    <div class="page-header-row">
      <div>
        <h2 style="margin: 0; font-size: 20px;">Operations Overview</h2>
        <p class="subtext" style="margin: 4px 0 0;">Live metrics queried directly from MySQL via Spring Boot REST API</p>
      </div>
      <button type="button" class="btn btn-secondary" (click)="load()" [disabled]="loading()">
        {{ loading() ? 'Refreshing...' : '↻ Refresh Metrics' }}
      </button>
    </div>

    @if (loading() && !summary()) {
      <div class="card"><app-loading-state label="Loading railway dashboard statistics..." /></div>
    } @else if (summary(); as data) {
      <div class="stats-grid">
        <a class="stat-card" routerLink="/passengers">
          <div>
            <div class="stat-label">Total Passengers</div>
            <div class="stat-value tabular-nums">{{ data.totalPassengers }}</div>
          </div>
          <div class="stat-icon-wrap" style="background: #dbeafe; color: #1d4ed8;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/bookings">
          <div>
            <div class="stat-label">Total Bookings</div>
            <div class="stat-value tabular-nums">{{ data.totalBookings }}</div>
          </div>
          <div class="stat-icon-wrap" style="background: #fef3c7; color: #b45309;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/trains">
          <div>
            <div class="stat-label">Total Trains</div>
            <div class="stat-value tabular-nums">{{ data.totalTrains }}</div>
          </div>
          <div class="stat-icon-wrap" style="background: #ede9fe; color: #6d28d9;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18l-2 3M16 18l2 3"/>
            </svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/tickets">
          <div>
            <div class="stat-label">Total Tickets</div>
            <div class="stat-value tabular-nums">{{ data.totalTickets }}</div>
          </div>
          <div class="stat-icon-wrap" style="background: #d1fae5; color: #059669;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>
            </svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/stations">
          <div>
            <div class="stat-label">Total Stations</div>
            <div class="stat-value tabular-nums">{{ data.totalStations }}</div>
          </div>
          <div class="stat-icon-wrap" style="background: #e0f2fe; color: #0284c7;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"/>
            </svg>
          </div>
        </a>

        <a class="stat-card" routerLink="/platform-allocations">
          <div>
            <div class="stat-label">Platform Allocations</div>
            <div class="stat-value tabular-nums">{{ data.totalPlatformAllocations }}</div>
          </div>
          <div class="stat-icon-wrap" style="background: #fee2e2; color: #dc2626;">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>
            </svg>
          </div>
        </a>
      </div>

      <div class="dashboard-grid">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Recent Bookings</h3>
            <a routerLink="/bookings" class="btn btn-secondary btn-sm">Manage All →</a>
          </div>
          @if (data.recentBookings.length === 0) {
            <div class="empty-state">
              <h3>No bookings recorded yet</h3>
              <p>Create a booking to see recent activity here.</p>
            </div>
          } @else {
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Passenger</th>
                    <th>Journey Date</th>
                    <th>Class</th>
                    <th>Duration</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of data.recentBookings; track b.bookingId) {
                    <tr>
                      <td class="tabular-nums"><strong>#{{ b.bookingId }}</strong></td>
                      <td>
                        <div><strong>{{ b.passengerName }}</strong></div>
                        <div class="subtext">{{ b.ticketCount }} ticket(s)</div>
                      </td>
                      <td class="tabular-nums">{{ b.journeyDate }}</td>
                      <td>{{ b.bookingClass }}</td>
                      <td>
                        @if (b.journeyDuration) {
                          <span class="chip emerald">{{ b.journeyDuration }}</span>
                        } @else {
                          <span class="subtext">Pending stops</span>
                        }
                      </td>
                      <td class="tabular-nums"><strong>{{ b.totalAmount | currency:'INR':'symbol':'1.2-2' }}</strong></td>
                      <td><span [class]="statusBadgeClass(b.status)">{{ b.status }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <div style="display: flex; flex-direction: column; gap: 20px;">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Booking Status Summary</h3>
            </div>
            <div class="card-body">
              @if (data.bookingStatusSummary.length === 0) {
                <p class="subtext" style="margin: 0;">No booking statuses available.</p>
              } @else {
                <div style="display: flex; flex-direction: column; gap: 14px;">
                  @for (item of data.bookingStatusSummary; track item.status) {
                    <div>
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                        <span [class]="statusBadgeClass(item.status)">{{ item.status }}</span>
                        <strong class="tabular-nums">{{ item.count }} ({{ percent(item.count, data.totalBookings) }}%)</strong>
                      </div>
                      <div style="height: 8px; border-radius: 999px; background: #e2e8f0; overflow: hidden;">
                        <div
                          [style.width.%]="percent(item.count, data.totalBookings)"
                          [style.background]="statusColor(item.status)"
                          style="height: 100%; border-radius: 999px; transition: width 0.3s ease;"
                        ></div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Ticket Status Breakdown</h3>
            </div>
            <div class="card-body">
              @if (data.ticketStatusSummary.length === 0) {
                <p class="subtext" style="margin: 0;">No tickets issued yet.</p>
              } @else {
                <div style="display: flex; flex-direction: column; gap: 10px;">
                  @for (item of data.ticketStatusSummary; track item.status) {
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span [class]="statusBadgeClass(item.status)">{{ item.status }}</span>
                      <strong class="tabular-nums">{{ item.count }} ticket(s)</strong>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly notifications = inject(NotificationService);

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.dashboardService.getDashboard().subscribe({
      next: (res) => {
        this.summary.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.notifications.error(extractErrorMessage(err, 'Failed to load dashboard metrics.'));
      }
    });
  }

  percent(count: number, total: number): number {
    if (!total) return 0;
    return Math.round((count / total) * 100);
  }

  statusBadgeClass(status: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'CONFIRMED') return 'badge badge-confirmed';
    if (s === 'PENDING') return 'badge badge-pending';
    if (s === 'WAITLISTED') return 'badge badge-waitlisted';
    if (s === 'RAC') return 'badge badge-rac';
    if (s === 'CANCELLED') return 'badge badge-cancelled';
    return 'badge badge-neutral';
  }

  statusColor(status: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'CONFIRMED') return '#059669';
    if (s === 'PENDING') return '#d97706';
    if (s === 'WAITLISTED') return '#6d28d9';
    if (s === 'CANCELLED') return '#dc2626';
    return '#0284c7';
  }
}
