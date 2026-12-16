export interface Address {
  houseNumber: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface Passenger {
  passengerId: number;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  gender: string;
  email: string;
  address: Address;
  phones: string[];
  languages: string[];
  bookingCount: number;
}

export interface PassengerRequest {
  firstName: string;
  middleName?: string | null;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  address: Address;
  phones: string[];
  languages: string[];
}

export interface Booking {
  bookingId: number;
  passengerId: number;
  passengerName: string;
  passengerEmail: string;
  bookingDate: string;
  journeyDate: string;
  journeyDuration: string | null;
  journeyDurationMinutes: number | null;
  bookingClass: string;
  totalAmount: number;
  status: string;
  ticketCount: number;
}

export interface BookingRequest {
  passengerId: number;
  bookingDate: string;
  journeyDate: string;
  bookingClass: string;
  totalAmount: number;
  status: string;
}

export interface StationSummary {
  stationId: number;
  stationName: string;
  stationLocation: string;
  city: string;
  state: string;
}

export interface TrainSummary {
  trainId: number;
  trainName: string;
  trainType: string;
  totalCoaches: number;
}

export interface Train {
  trainId: number;
  trainName: string;
  trainType: string;
  totalCoaches: number;
  stations: StationSummary[];
  ticketCount: number;
}

export interface TrainRequest {
  trainName: string;
  trainType: string;
  totalCoaches: number;
  stationIds: number[];
}

export interface Station {
  stationId: number;
  stationLocation: string;
  stationName: string;
  city: string;
  state: string;
  facilities: string[];
  trains: TrainSummary[];
  allocationCount: number;
}

export interface StationRequest {
  stationLocation: string;
  stationName: string;
  city: string;
  state: string;
  facilities: string[];
}

export interface Ticket {
  ticketId: number;
  bookingId: number;
  bookingStatus: string;
  passengerName: string;
  trainId: number;
  trainName: string;
  trainType: string;
  allocationId: number | null;
  allocationStationName: string | null;
  allocationDate: string | null;
  allocationArrivalTime: string | null;
  allocationDepartureTime: string | null;
  pnrs: string[];
  seatNumber: string;
  fare: number;
  status: string;
}

export interface TicketRequest {
  bookingId: number;
  trainId: number;
  allocationId: number | null;
  pnrs: string[];
  seatNumber: string;
  fare: number;
  status: string;
}

export interface TicketSummary {
  ticketId: number;
  bookingId: number;
  trainName: string;
  seatNumber: string;
  status: string;
  pnrs: string[];
}

export interface PlatformAllocation {
  allocationId: number;
  stationId: number;
  stationName: string;
  stationCity: string;
  arrivalTime: string;
  departureTime: string;
  allocatedDate: string;
  tickets: TicketSummary[];
}

export interface PlatformAllocationRequest {
  stationId: number;
  arrivalTime: string;
  departureTime: string;
  allocatedDate: string;
  ticketIds: number[];
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface DashboardSummary {
  totalPassengers: number;
  totalBookings: number;
  totalTrains: number;
  totalTickets: number;
  totalStations: number;
  totalPlatformAllocations: number;
  recentBookings: Booking[];
  bookingStatusSummary: StatusCount[];
  ticketStatusSummary: StatusCount[];
}
