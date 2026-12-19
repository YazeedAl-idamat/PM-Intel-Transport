export const stations = [
  ["Main Gate", "البوابة الرئيسية"],
  ["Library", "المكتبة"],
  ["Engineering", "الهندسة"],
  ["North Gate", "البوابة الشمالية"],
  ["Science", "العلوم"],
  ["Medicine", "الطب"],
  ["South Gate", "البوابة الجنوبية"],
  ["Arts", "الآداب"],
  ["Stadium", "الملعب"],
  ["Sports Complex", "المجمع الرياضي"],
];
export const initialRoutes = [
  {
    id: 1,
    bus: "07",
    stops: [0, 1, 2, 3],
    times: [4, 7, 10, 13],
    available: 8,
    capacity: 24,
    color: "#00634b",
  },
  {
    id: 2,
    bus: "12",
    stops: [0, 4, 5, 6],
    times: [9, 12, 15, 18],
    available: 2,
    capacity: 24,
    color: "#315e91",
  },
  {
    id: 3,
    bus: "15",
    stops: [0, 7, 8, 9],
    times: [12, 15, 17, 20],
    available: 0,
    capacity: 24,
    color: "#774f80",
  },
];
export const translate = (lang, en, ar) => (lang === "ar" ? ar : en);
export function readBookings() {
  try {
    return JSON.parse(localStorage.getItem("campusflow-bookings") || "[]");
  } catch {
    return [];
  }
}

export function availableSeats(route, bookings) {
  return Math.max(
    0,
    route.available - bookings.filter((b) => b.routeId === route.id).length,
  );
}
export function canReserve(route, origin, bookings) {
  return (
    route.stops.includes(origin) &&
    origin !== route.stops.at(-1) &&
    availableSeats(route, bookings) > 0 &&
    !bookings.some((b) => b.routeId === route.id)
  );
}
