import React, { useCallback, useEffect, useState } from "react";
import { Icon } from "../components/Icon";
import { CampusMap } from "../components/CampusMap";
import { DemoSignIn } from "../components/DemoSignIn";
import { RouteEditor } from "../components/RouteEditor";
import {
  stations,
  initialRoutes,
  readBookings,
  availableSeats,
  canReserve,
} from "../services/demo";

export default function App() {
  const [lang, setLang] = useState(
    () => localStorage.getItem("campusflow-lang") || "en",
  );
  const [page, setPage] = useState("map");
  const [role, setRole] = useState("student");
  const [routes, setRoutes] = useState(initialRoutes);
  const [routeId, setRouteId] = useState(1);
  const [origin, setOrigin] = useState(0);
  const [bookings, setBookings] = useState(readBookings);
  const [modal, setModal] = useState(null);
  const [query, setQuery] = useState("");
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");
  const [sharing, setSharing] = useState(false);
  const [position, setPosition] = useState(null);
  const [gpsError, setGpsError] = useState("");
  const t = useCallback((en, ar) => (lang === "ar" ? ar : en), [lang]);
  const station = useCallback(
    (id) => stations[id]?.[lang === "ar" ? 1 : 0] || "",
    [lang],
  );
  const route = routes.find((r) => r.id === routeId) || routes[0];
  const available = (r) => availableSeats(r, bookings);
  const seatLabel = (r) =>
    available(r) === 0
      ? t("Full", "مكتملة")
      : t(`${available(r)} seats left`, `المقاعد المتاحة: ${available(r)}`);
  const selectRoute = (id) => {
    setRouteId(id);
    setOrigin(0);
    setPage("map");
    setModal(null);
  };
  const notify = (message) => {
    setNotice(message);
  };
  useEffect(() => {
    setOrigin(route.stops[0]);
  }, [route]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("campusflow-lang", lang);
  }, [lang]);
  useEffect(() => {
    setOrigin(route.stops[0]);
  }, [route]);
  useEffect(() => {
    localStorage.setItem("campusflow-bookings", JSON.stringify(bookings));
  }, [bookings]);
  useEffect(() => {
    setOrigin(route.stops[0]);
  }, [route]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    setOrigin(route.stops[0]);
  }, [route]);
  useEffect(() => {
    if (!modal) return;
    const handler = (e) => {
      if (e.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [modal]);
  useEffect(() => {
    setOrigin(route.stops[0]);
  }, [route]);
  useEffect(() => {
    if (!sharing) return;
    if (!navigator.geolocation) {
      setGpsError("Geolocation unavailable");
      setSharing(false);
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (p) => {
        setPosition([p.coords.latitude, p.coords.longitude]);
        setGpsError("");
      },
      () => {
        setGpsError("Location permission denied or unavailable");
        setSharing(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [sharing]);
  const book = () => {
    if (!canReserve(route, origin, bookings)) {
      setModal(null);
      notify(t("This bus is full.", "الحافلة مكتملة."));
      return;
    }
    if (bookings.some((b) => b.routeId === route.id)) {
      setModal(null);
      setPage("bookings");
      return;
    }
    setBookings((old) => [
      ...old,
      { id: crypto.randomUUID(), routeId: route.id, origin },
    ]);
    setModal(null);
    notify(t("Reservation confirmed", "تم تأكيد الحجز"));
    setPage("bookings");
  };
  const cancel = (id) => {
    setBookings((old) => old.filter((b) => b.id !== id));
    setModal(null);
    notify(t("Reservation cancelled", "تم إلغاء الحجز"));
  };
  const changeRole = (value) => {
    setRole(value);
    setPage(value === "student" ? "map" : value);
    setSharing(false);
    setModal(null);
  };
  const nav =
    role === "student"
      ? [
          ["map", "map", t("Live map", "الخريطة المباشرة")],
          ["routes", "routes", t("Routes", "المسارات")],
          ["bookings", "ticket", t("Reservations", "الحجوزات")],
        ]
      : [
          [
            role,
            role === "driver" ? "bus" : "routes",
            role === "driver"
              ? t("Driver console", "واجهة السائق")
              : t("Fleet management", "إدارة الأسطول"),
          ],
        ];
  return (
    <>
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            changeRole("student");
          }}
        >
          <span className="brand-icon">
            <Icon name="bus" size={25} />
          </span>
          <span>
            Intel Transport<small>CampusFlow · UJ</small>
          </span>
        </a>
        <nav aria-label={t("Main navigation", "التنقل الرئيسي")}>
          {nav.map(([key, icon, label]) => (
            <button
              key={key}
              className={page === key ? "nav-item active" : "nav-item"}
              aria-current={page === key ? "page" : undefined}
              onClick={() => setPage(key)}
            >
              <Icon name={icon} />
              {label}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="outline"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
          >
            <Icon name="globe" />
            {lang === "en" ? "العربية" : "English"}
          </button>
          {user && role === "student" && (
            <button
              className="outline"
              onClick={() => {
                setUser(null);
                notify(t("Signed out", "تم تسجيل الخروج"));
              }}
            >
              {t("Sign out", "تسجيل الخروج")}
            </button>
          )}
          <select
            aria-label={t("Demo role", "الدور التجريبي")}
            value={role}
            onChange={(e) => changeRole(e.target.value)}
          >
            <option value="student">{t("Student", "طالب")}</option>
            <option value="driver">{t("Driver", "سائق")}</option>
            <option value="admin">{t("Admin", "إدارة")}</option>
          </select>
        </div>
      </header>
      <div className="demo-bar">
        <span className="dot" />{" "}
        {t(
          "Prototype mode · Sample data",
          "وضع النموذج الأولي · بيانات تجريبية",
        )}
      </div>
      {page === "map" && (
        <main className="map-layout">
          <section className="journey">
            <p className="eyebrow">{t("Student transport", "نقل الطلبة")}</p>
            <h1>{t("Live bus tracking", "تتبع الحافلات المباشر")}</h1>
            <p className="muted">
              {t(
                "Choose a route to view stops and seat availability.",
                "اختر مسارًا لعرض المحطات والمقاعد المتاحة.",
              )}
            </p>
            <label className="field">
              {t("Bus route", "مسار الحافلة")}
              <select
                value={route.id}
                onChange={(e) => {
                  setRouteId(Number(e.target.value));
                  setOrigin(0);
                }}
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {t("Bus", "الحافلة")} {r.bus} · {station(r.stops.at(-1))}
                  </option>
                ))}
              </select>
            </label>
            <div className="metrics">
              <div>
                <span className="muted">
                  {t("Arrival at selected stop", "الوصول للمحطة المختارة")}
                </span>
                <strong>
                  {route.times[route.stops.indexOf(origin)]} {t("min", "د")}
                </strong>
              </div>
              <div>
                <span className="muted">{t("Availability", "التوفر")}</span>
                <strong className={available(route) ? "green" : "red"}>
                  {available(route)}
                </strong>
                <span className="muted">{t("seats", "مقاعد")}</span>
              </div>
            </div>
            <h2>{t("Route stops", "محطات المسار")}</h2>
            <ol className="timeline">
              {route.stops.map((s, i) => (
                <li key={s}>
                  <button
                    className={origin === s ? "stop selected" : "stop"}
                    onClick={() => setOrigin(s)}
                  >
                    <span>{station(s)}</span>
                    <small>
                      {route.times[i]} {t("min", "د")}
                    </small>
                  </button>
                </li>
              ))}
            </ol>
            <button
              className="primary"
              disabled={!available(route) || origin === route.stops.at(-1)}
              onClick={() => (user ? setModal("book") : setModal("signin"))}
            >
              <Icon name="seat" />
              {t("Reserve a seat", "احجز مقعدًا")}
            </button>
            {origin === route.stops.at(-1) && (
              <p className="muted">
                {t("Choose an earlier boarding stop.", "اختر محطة صعود سابقة.")}
              </p>
            )}
            <button className="text-button" onClick={() => setPage("routes")}>
              {t("Browse all routes", "تصفح جميع المسارات")}
            </button>
          </section>
          <CampusMap route={route} stationName={station} t={t} />
        </main>
      )}
      {page === "routes" && (
        <main className="content">
          <p className="eyebrow">{t("Campus network", "شبكة الحرم")}</p>
          <h1>{t("Bus routes", "مسارات الحافلات")}</h1>
          <label className="search">
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Search routes or stops", "ابحث عن مسار أو محطة")}
            />
          </label>
          <div className="cards">
            {routes
              .filter((r) =>
                [r.bus, ...r.stops.map(station)]
                  .join(" ")
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              )
              .map((r) => (
                <article className="card" key={r.id}>
                  <div className="card-icon" style={{ background: r.color }}>
                    <Icon name="bus" />
                  </div>
                  <h2>
                    {t("Bus", "الحافلة")} {r.bus}
                  </h2>
                  <p>
                    {station(r.stops[0])} → {station(r.stops.at(-1))}
                  </p>
                  <span className="pill">{seatLabel(r)}</span>
                  <button className="outline" onClick={() => selectRoute(r.id)}>
                    <Icon name="map" />
                    {t("View on map", "عرض على الخريطة")}
                  </button>
                </article>
              ))}
          </div>
          {!routes.some((r) =>
            [r.bus, ...r.stops.map(station)]
              .join(" ")
              .toLowerCase()
              .includes(query.toLowerCase()),
          ) && <p>{t("No matching routes.", "لا توجد مسارات مطابقة.")}</p>}
        </main>
      )}
      {page === "bookings" && (
        <main className="content">
          <p className="eyebrow">{t("Student transport", "نقل الطلبة")}</p>
          <h1>{t("My reservations", "حجوزاتي")}</h1>
          {bookings.length === 0 ? (
            <article className="card empty">
              <Icon name="ticket" size={36} />
              <h2>{t("No reservations yet", "لا توجد حجوزات بعد")}</h2>
              <p>
                {t(
                  "Choose a bus route to reserve a seat.",
                  "اختر مسارًا لحجز مقعد.",
                )}
              </p>
              <button className="primary" onClick={() => setPage("routes")}>
                {t("Browse routes", "تصفح المسارات")}
              </button>
            </article>
          ) : (
            <div className="cards">
              {bookings.map((b) => {
                const r = routes.find((x) => x.id === b.routeId);
                if (!r) return null;
                return (
                  <article className="card" key={b.id}>
                    <span className="pill">{t("Confirmed", "مؤكد")}</span>
                    <h2>
                      {t("Bus", "الحافلة")} {r.bus}
                    </h2>
                    <p>
                      {station(b.origin)} → {station(r.stops.at(-1))}
                    </p>
                    <button
                      className="outline danger"
                      onClick={() => setModal({ type: "cancel", id: b.id })}
                    >
                      {t("Cancel reservation", "إلغاء الحجز")}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      )}
      {page === "driver" && (
        <main className="content">
          <p className="eyebrow">{t("Operations", "العمليات")}</p>
          <h1>{t("Driver console", "واجهة السائق")}</h1>
          <article className="card">
            <h2>{t("Location sharing", "مشاركة الموقع")}</h2>
            <p>
              {t(
                "Share browser location while operating the bus. Demo locations stay on this device.",
                "شارك موقع المتصفح أثناء تشغيل الحافلة. تبقى المواقع التجريبية على هذا الجهاز.",
              )}
            </p>
            <label className="field">
              {t("Assigned bus", "الحافلة المخصصة")}
              <select
                value={routeId}
                disabled={sharing}
                onChange={(e) => setRouteId(Number(e.target.value))}
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.bus}
                  </option>
                ))}
              </select>
            </label>
            <span className="pill">
              {sharing
                ? t("Sharing", "تتم المشاركة")
                : t("Not sharing", "المشاركة متوقفة")}
            </span>
            {position && sharing && (
              <p dir="ltr">{position.map((x) => x.toFixed(5)).join(", ")}</p>
            )}
            {gpsError && (
              <p className="red">
                {t(
                  "Location unavailable. Check browser permissions.",
                  "الموقع غير متاح. تحقق من أذونات المتصفح.",
                )}
              </p>
            )}
            <button
              className="primary"
              onClick={() => {
                setGpsError("");
                setSharing(!sharing);
              }}
            >
              {sharing
                ? t("Stop sharing", "إيقاف المشاركة")
                : t("Start sharing", "بدء المشاركة")}
            </button>
          </article>
        </main>
      )}
      {page === "admin" && (
        <main className="content">
          <p className="eyebrow">{t("Operations", "العمليات")}</p>
          <h1>{t("Fleet management", "إدارة الأسطول")}</h1>
          <p className="muted">
            {t(
              "Demo changes last for this session.",
              "تستمر التغييرات التجريبية لهذه الجلسة.",
            )}
          </p>
          <div className="cards">
            {routes.map((r) => (
              <article className="card" key={r.id}>
                <h2>
                  {t("Bus", "الحافلة")} {r.bus}
                </h2>
                <p>{r.stops.map(station).join(" · ")}</p>
                <p>
                  {t("Capacity", "السعة")}: {r.capacity}
                </p>
                <button
                  className="outline"
                  onClick={() => setModal({ type: "route", id: r.id })}
                >
                  {t("Edit route stops", "تعديل محطات المسار")}
                </button>
                <button
                  className="outline"
                  onClick={() => setModal({ type: "edit", id: r.id })}
                >
                  {t("Edit bus capacity", "تعديل سعة الحافلة")}
                </button>
              </article>
            ))}
          </div>
        </main>
      )}
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t("Transport dialog", "نافذة النقل")}
          >
            <button
              className="close"
              aria-label={t("Close", "إغلاق")}
              onClick={() => setModal(null)}
            >
              <Icon name="close" />
            </button>
            {modal === "signin" && (
              <DemoSignIn
                t={t}
                onContinue={(email) => {
                  setUser(email);
                  setModal("book");
                }}
              />
            )}
            {modal === "book" && (
              <>
                <h2>{t("Confirm reservation", "تأكيد الحجز")}</h2>
                <p>
                  {t("Bus", "الحافلة")} {route.bus} · {station(origin)} →{" "}
                  {station(route.stops.at(-1))}
                </p>
                <button className="primary" onClick={book}>
                  {t("Confirm seat", "تأكيد المقعد")}
                </button>
              </>
            )}
            {modal.type === "cancel" && (
              <>
                <h2>{t("Cancel reservation?", "إلغاء الحجز؟")}</h2>
                <p>{t("Your seat will be released.", "سيتم إتاحة مقعدك.")}</p>
                <button className="primary" onClick={() => cancel(modal.id)}>
                  {t("Yes, cancel", "نعم، إلغاء")}
                </button>
                <button className="text-button" onClick={() => setModal(null)}>
                  {t("Keep reservation", "الاحتفاظ بالحجز")}
                </button>
              </>
            )}
            {modal.type === "route" && (
              <RouteEditor
                route={routes.find((r) => r.id === modal.id)}
                station={station}
                t={t}
                onSave={(stops) => {
                  if (bookings.some((b) => b.routeId === modal.id)) {
                    notify(
                      t(
                        "Cancel existing demo reservations before editing this route.",
                        "ألغِ الحجوزات التجريبية قبل تعديل المسار.",
                      ),
                    );
                    return;
                  }
                  setRoutes((old) =>
                    old.map((r) =>
                      r.id === modal.id
                        ? { ...r, stops, times: stops.map((_, i) => 4 + i * 3) }
                        : r,
                    ),
                  );
                  setOrigin(0);
                  setModal(null);
                  notify(t("Route updated", "تم تحديث المسار"));
                }}
              />
            )}
            {modal.type === "edit" && (
              <>
                <h2>{t("Edit capacity", "تعديل السعة")}</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const capacity = Number(
                      new FormData(e.currentTarget).get("capacity"),
                    );
                    const r = routes.find((x) => x.id === modal.id);
                    const occupied = r.capacity - r.available;
                    if (
                      capacity <
                      occupied +
                        bookings.filter((b) => b.routeId === r.id).length
                    ) {
                      notify(
                        t(
                          "Capacity is below occupied seats.",
                          "السعة أقل من المقاعد المشغولة.",
                        ),
                      );
                      return;
                    }
                    setRoutes((old) =>
                      old.map((x) =>
                        x.id === r.id
                          ? { ...x, capacity, available: capacity - occupied }
                          : x,
                      ),
                    );
                    setModal(null);
                    notify(t("Capacity updated", "تم تحديث السعة"));
                  }}
                >
                  <label className="field">
                    {t("Total seats", "إجمالي المقاعد")}
                    <input
                      name="capacity"
                      type="number"
                      min="1"
                      max="100"
                      required
                      defaultValue={
                        routes.find((r) => r.id === modal.id).capacity
                      }
                    />
                  </label>
                  <button className="primary">{t("Save", "حفظ")}</button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  );
}
