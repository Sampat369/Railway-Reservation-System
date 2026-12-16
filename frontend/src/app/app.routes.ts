import { Routes } from '@angular/router';
import { DashboardPageComponent } from './pages/dashboard.page';
import { PassengersPageComponent } from './pages/passengers.page';
import { BookingsPageComponent } from './pages/bookings.page';
import { TrainsPageComponent } from './pages/trains.page';
import { StationsPageComponent } from './pages/stations.page';
import { TicketsPageComponent } from './pages/tickets.page';
import { PlatformAllocationsPageComponent } from './pages/platform-allocations.page';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    component: DashboardPageComponent,
    data: { title: 'Control Dashboard', subtitle: 'Real-time reservation statistics & booking status summary' }
  },
  {
    path: 'passengers',
    component: PassengersPageComponent,
    data: { title: 'Passenger Management', subtitle: 'Composite addresses, dynamic age from DOB, phones & languages' }
  },
  {
    path: 'bookings',
    component: BookingsPageComponent,
    data: { title: 'Booking Management', subtitle: 'Reservations, travel classes, amounts & derived journey duration' }
  },
  {
    path: 'trains',
    component: TrainsPageComponent,
    data: { title: 'Train Management', subtitle: 'Fleet configuration & M:N station route stops' }
  },
  {
    path: 'stations',
    component: StationsPageComponent,
    data: { title: 'Station Management', subtitle: 'Independent Station_Name & Station_Location with facilities' }
  },
  {
    path: 'tickets',
    component: TicketsPageComponent,
    data: { title: 'Ticket Management', subtitle: 'Generate tickets, assign trains & manage multivalued PNRs' }
  },
  {
    path: 'platform-allocations',
    component: PlatformAllocationsPageComponent,
    data: { title: 'Platform Allocations', subtitle: 'Schedule arrival/departure windows & link tickets' }
  },
  { path: '**', redirectTo: 'dashboard' }
];
