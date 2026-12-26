// Apply the row committed by the server, not an optimistic booking guess.
export function applyBooking(data, booking) {
  const previous = data.bookings.find((row) => row.id === booking.id);
  const occupiedBefore = previous?.status === "confirmed" ? 1 : 0;
  const occupiedAfter = booking.status === "confirmed" ? 1 : 0;
  return {
    ...data,
    bookings: previous
      ? data.bookings.map((row) => row.id === booking.id ? booking : row)
      : [...data.bookings, booking],
    availability: data.availability.map((row) => row.trip_id === booking.trip_id
      ? { ...row, available: Math.max(0, row.available + occupiedBefore - occupiedAfter) }
      : row),
  };
}
