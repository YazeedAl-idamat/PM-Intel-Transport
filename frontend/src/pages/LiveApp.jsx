import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, saveSession, session } from "../services/api";
import { Icon } from "../components/Icon";
import { LiveMap } from "../components/LiveMap";
import { ManagementEditor } from "../components/ManagementEditor";
import { TripEditor } from "../components/TripEditor";
import { localizeMessage, reservationStatus } from "../services/messages";
import { applyBooking } from "../services/bookings";

export default function LiveApp() {
  const [lang, setLang] = useState(
    () => localStorage.getItem("campusflow-lang") || "en",
  );
  const [profile, setProfile] = useState(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState({
    routes: [],
    stops: [],
    trips: [],
    buses: [],
    bookings: [],
    availability: [],
  });
  const [tripId, setTripId] = useState("");
  const [origin, setOrigin] = useState("");
  const [location, setLocation] = useState(null);
  const [eta, setEta] = useState(null);
  const [page, setPage] = useState("map");
  const [register, setRegister] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [sharing, setSharing] = useState(false);
  const availabilityVersion = useRef(0);
  const t = useCallback((en, ar) => (lang === "ar" ? ar : en), [lang]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("campusflow-lang", lang);
  }, [lang]);
  useEffect(() => {
    let active = true;
    if (!session()) {
      setReady(true);
      return;
    }
    api("/profile")
      .then((p) => {
        if (active) setProfile(p);
      })
      .catch(() => {
        saveSession(null);
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  const load = useCallback(async () => {
    const [routes, stops, trips, buses, bookings, availability] =
      await Promise.all([
        api("/routes"),
        api("/stops"),
        api("/trips"),
        api("/buses"),
        api("/reservations"),
        api("/availability"),
      ]);
    setData({ routes, stops, trips, buses, bookings, availability });
    setTripId((old) =>
      trips.some((t) => t.id === old)
        ? old
        : trips.find((t) => ["active", "planned"].includes(t.status))?.id || "",
    );
  }, []);
  useEffect(() => {
    if (profile) load().catch((e) => setMessage(e.message));
  }, [profile, load]);
  const trip = data.trips.find((x) => x.id === tripId);
  const route = data.routes.find((x) => x.id === trip?.route_id);
  const stops = useMemo(
    () =>
      (route?.route_stops || [])
        .slice()
        .sort((a, b) => a.stop_order - b.stop_order)
        .map((x) => x.stops || data.stops.find((s) => s.id === x.stop_id))
        .filter(Boolean),
    [route, data.stops],
  );
  useEffect(() => {
    setOrigin(stops[0]?.id || "");
  }, [stops]);
  useEffect(() => {
    if (!profile || !tripId) {
      setLocation(null);
      return;
    }
    let active = true;
    const poll = () =>
      api("/trips/" + tripId + "/location")
        .then((x) => {
          if (active) setLocation(x);
        })
        .catch(() => {
          if (active) setLocation(null);
        });
    poll();
    const timer = setInterval(poll, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [profile, tripId]);
  useEffect(() => {
    setEta(null);
    if (!tripId || !origin || !location) return;
    let active = true;
    api("/trips/" + tripId + "/eta/" + origin)
      .then((x) => {
        if (active) setEta(x);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [tripId, origin, location]);
  useEffect(() => {
    if (!sharing || !tripId) return;
    if (!navigator.geolocation) {
      setMessage("Geolocation unavailable.");
      setSharing(false);
      return;
    }
    let last = 0;
    const watch = navigator.geolocation.watchPosition(
      (p) => {
        if (Date.now() - last < 10000) return;
        last = Date.now();
        api("/locations", {
          method: "POST",
          body: {
            trip_id: tripId,
            latitude: p.coords.latitude,
            longitude: p.coords.longitude,
            recorded_at: new Date().toISOString(),
          },
        }).catch((e) => {
          setMessage(e.message);
          setSharing(false);
        });
      },
      () => {
        setMessage("Location permission denied or unavailable.");
        setSharing(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 15000 },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [sharing, tripId]);
  const action = async (fn) => {
    setBusy(true);
    setMessage("");
    try {
      await fn();
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  };
  const authenticate = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    action(async () => {
      const result = await api("/auth/" + (register ? "register" : "login"), {
        method: "POST",
        body: { email: f.get("email"), password: f.get("password") },
      });
      if (!result.access_token) {
        setMessage(
          t(
            "Check your email to confirm your account.",
            "تحقق من بريدك لتأكيد الحساب.",
          ),
        );
        return;
      }
      saveSession(result);
      const p = await api("/profile");
      setProfile(p);
      setPage("map");
    });
  };
  const signOut = () => {
    availabilityVersion.current += 1;
    setSharing(false);
    saveSession(null);
    setProfile(null);
    setMessage("");
    setPage("map");
    setData({
      routes: [],
      stops: [],
      trips: [],
      buses: [],
      bookings: [],
      availability: [],
    });
    setTripId("");
  };
  const acceptBooking = (booking) => {
    const version = ++availabilityVersion.current;
    setData((current) => applyBooking(current, booking));
    // The committed row is already authoritative. Refresh only shared capacity
    // in the background instead of holding the UI for six unrelated requests.
    const token = session()?.access_token;
    api("/availability").then((availability) => {
      if (session()?.access_token === token && availabilityVersion.current === version)
        setData((current) => ({ ...current, availability }));
    }).catch(() => {
      if (session()?.access_token === token && availabilityVersion.current === version)
        setMessage("Reservation saved, but seat availability could not refresh. Please refresh the page.");
    });
  };
  const reserve = () =>
    action(async () => {
      const booking = await api("/reservations", {
        method: "POST",
        body: { trip_id: tripId, boarding_stop_id: origin },
      });
      acceptBooking(booking);
      setPage("bookings");
      setMessage(t("Reservation confirmed.", "تم تأكيد الحجز."));
    });
  const cancel = (id) =>
    action(async () => {
      const booking = await api("/reservations/" + id, { method: "DELETE" });
      acceptBooking(booking);
      setMessage(t("Reservation cancelled.", "تم إلغاء الحجز."));
    });
  const create = (e, kind) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    let body;
    if (kind === "buses")
      body = {
        bus_number: form.get("number"),
        capacity: Number(form.get("capacity")),
      };
    if (kind === "stops")
      body = {
        name: form.get("name"),
        latitude: Number(form.get("lat")),
        longitude: Number(form.get("lng")),
      };
    if (kind === "routes")
      body = { name: form.get("name"), stop_ids: form.getAll("stops") };
    if (kind === "trips")
      body = {
        route_id: form.get("route"),
        bus_id: form.get("bus"),
        driver_id: form.get("driver") || null,
        departure_at: new Date(form.get("departure")).toISOString(),
        status: form.get("status"),
      };
    action(async () => {
      await api("/" + kind, { method: "POST", body });
      await load();
      setMessage(t("Created successfully.", "تم الإنشاء بنجاح."));
    });
  };
  const busName = (x) => x?.buses?.bus_number || "";
  const remaining = data.availability.find(
    (x) => x.trip_id === tripId,
  )?.available;
  const driverTrips = data.trips.filter(
    (x) => x.driver_id === profile?.id && x.status === "active",
  );
  const tripOptions = (list) =>
    list.map((x) => (
      <option key={x.id} value={x.id}>
        {busName(x)} ·{" "}
        {data.routes.find((r) => r.id === x.route_id)?.name || ""} ·{" "}
        {new Date(x.departure_at).toLocaleString(lang)}
      </option>
    ));
  const nav =
    profile?.role === "admin"
      ? [
          ["map", t("Map", "الخريطة")],
          ["admin", t("Management", "الإدارة")],
        ]
      : profile?.role === "driver"
        ? [
            ["map", t("Map", "الخريطة")],
            ["driver", t("Driver console", "واجهة السائق")],
          ]
        : [
            ["map", t("Live map", "الخريطة المباشرة")],
            ["bookings", t("Reservations", "الحجوزات")],
          ];
  return (
    <>
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">
            <Icon name="bus" size={25} />
          </span>
          <span>
            Intel Transport<small>CampusFlow · UJ</small>
          </span>
        </div>
        {profile && (
          <nav>
            {nav.map(([key, label]) => (
              <button
                key={key}
                className={"nav-item " + (page === key ? "active" : "")}
                onClick={() => {
                  setPage(key);
                  setSharing(false);
                }}
              >
                {label}
              </button>
            ))}
          </nav>
        )}
        <div className="header-actions">
          <button
            className="outline"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
          >
            <Icon name="globe" />
            {lang === "en" ? "العربية" : "English"}
          </button>
          {profile && (
            <button className="outline" onClick={signOut}>
              {t("Sign out", "تسجيل الخروج")}
            </button>
          )}
        </div>
      </header>
      {message && (
        <div className="demo-bar" role="status">
          {localizeMessage(message, lang)}
          <button onClick={() => setMessage("")} aria-label={t("Dismiss", "إغلاق")}>
            ×
          </button>
        </div>
      )}
      {!ready ? (
        <main className="content">{t("Loading…", "جار التحميل…")}</main>
      ) : !profile ? (
        <main className="content">
          <section className="card empty">
            <p className="eyebrow">CampusFlow</p>
            <h1>
              {register
                ? t("Create account", "إنشاء حساب")
                : t("Sign in", "تسجيل الدخول")}
            </h1>
            <form onSubmit={authenticate} className="auth-form">
              <label className="field">
                {t("Email", "البريد الإلكتروني")}
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
              </label>
              <label className="field">
                {t("Password", "كلمة المرور")}
                <input
                  name="password"
                  type="password"
                  minLength={8}
                  required
                  autoComplete={register ? "new-password" : "current-password"}
                />
              </label>
              <button className="primary" disabled={busy}>
                {register
                  ? t("Register", "تسجيل")
                  : t("Sign in", "تسجيل الدخول")}
              </button>
            </form>
            <button
              className="text-button"
              onClick={() => {
                setRegister(!register);
                setMessage("");
              }}
            >
              {register
                ? t("Already registered? Sign in", "لديك حساب؟ سجل الدخول")
                : t("Create an account", "إنشاء حساب")}
            </button>
          </section>
        </main>
      ) : (
        <>
          {page === "map" && (
            <main className="map-layout">
              <section className="journey">
                <p className="eyebrow">{t("Campus transport", "نقل الحرم")}</p>
                <h1>{t("Live bus tracking", "تتبع الحافلات المباشر")}</h1>
                {data.trips.length ? (
                  <>
                    <label className="field">
                      {t("Trip", "الرحلة")}
                      <select
                        value={tripId}
                        onChange={(e) => {
                          setTripId(e.target.value);
                          setSharing(false);
                        }}
                      >
                        {tripOptions(data.trips)}
                      </select>
                    </label>
                    <div className="metrics">
                      <div>
                        <span className="muted">
                          {t("Seats available", "المقاعد المتاحة")}
                        </span>
                        <strong>{remaining ?? "—"}</strong>
                      </div>
                    </div>
                    <h2>{t("Route stops", "محطات المسار")}</h2>
                    <ol className="timeline">
                      {stops.map((s) => (
                        <li key={s.id}>
                          <button
                            className={
                              "stop " + (origin === s.id ? "selected" : "")
                            }
                            onClick={() => setOrigin(s.id)}
                          >
                            {s.name}
                          </button>
                        </li>
                      ))}
                    </ol>
                    {profile.role === "student" && (
                      <button
                        className="primary"
                        disabled={
                          busy ||
                          !origin ||
                          origin === stops.at(-1)?.id ||
                          !remaining
                        }
                        onClick={reserve}
                      >
                        {t("Reserve a seat", "احجز مقعدًا")}
                      </button>
                    )}
                    {eta && (
                      <p className="muted">
                        {t(
                          "Estimated arrival at selected stop",
                          "الوصول المتوقع للمحطة المختارة",
                        )}
                        : {eta.minutes} {t("min", "د")} ·{" "}
                        {t("straight-line estimate", "تقدير بخط مستقيم")}
                      </p>
                    )}
                    <p className="muted">
                      {location
                        ? t("Last location: ", "آخر موقع: ") +
                          new Date(location.recorded_at).toLocaleString(lang)
                        : t("No GPS location available.", "لا يتوفر موقع GPS.")}
                    </p>
                  </>
                ) : (
                  <p className="muted">
                    {t(
                      "No trips have been created yet.",
                      "لم يتم إنشاء رحلات بعد.",
                    )}
                  </p>
                )}
              </section>
              <LiveMap stops={stops} location={location} />
            </main>
          )}
          {page === "bookings" && (
            <main className="content">
              <h1>{t("My reservations", "حجوزاتي")}</h1>
              {data.bookings.length === 0 && (
                <p>{t("No reservations yet.", "لا توجد حجوزات بعد.")}</p>
              )}
              <div className="cards">
                {data.bookings.map((b) => (
                  <article className="card" key={b.id}>
                    <h2>
                      {data.trips.find((x) => x.id === b.trip_id)?.buses
                        ?.bus_number || t("Trip", "رحلة")}
                    </h2>
                    <p>
                      {
                        data.stops.find((x) => x.id === b.boarding_stop_id)
                          ?.name
                      }
                    </p>
                    <span className="pill">{reservationStatus(b.status, lang)}</span>
                    {b.status === "confirmed" && (
                      <button
                        className="outline danger"
                        disabled={busy}
                        onClick={() => cancel(b.id)}
                      >
                        {t("Cancel reservation", "إلغاء الحجز")}
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </main>
          )}
          {page === "driver" && (
            <main className="content">
              <h1>{t("Driver console", "واجهة السائق")}</h1>
              <section className="card empty">
                {driverTrips.length ? (
                  <>
                    <label className="field">
                      {t("Assigned active trip", "الرحلة النشطة المخصصة")}
                      <select
                        value={tripId}
                        disabled={sharing}
                        onChange={(e) => setTripId(e.target.value)}
                      >
                        <option value="">
                          {t("Select trip", "اختر رحلة")}
                        </option>
                        {tripOptions(driverTrips)}
                      </select>
                    </label>
                    <button
                      className="primary"
                      disabled={!driverTrips.some((x) => x.id === tripId)}
                      onClick={() => setSharing(!sharing)}
                    >
                      {sharing
                        ? t("Stop sharing", "إيقاف المشاركة")
                        : t("Start sharing", "بدء المشاركة")}
                    </button>
                  </>
                ) : (
                  <p>
                    {t("No active trip assigned.", "لا توجد رحلة نشطة مخصصة.")}
                  </p>
                )}
              </section>
            </main>
          )}
          {page === "admin" && (
            <main className="content">
              <h1>{t("Transport management", "إدارة النقل")}</h1>
              <div className="cards">
                {["buses", "stops", "routes", "trips"].map((kind, i) => (
                  <section className="card" key={kind}>
                    <h2>
                      {
                        [
                          t("Create bus", "إضافة حافلة"),
                          t("Create stop", "إضافة محطة"),
                          t("Create route", "إضافة مسار"),
                          t("Create trip", "إضافة رحلة"),
                        ][i]
                      }
                    </h2>
                    <form
                      className="auth-form"
                      onSubmit={(e) => create(e, kind)}
                    >
                      {kind === "buses" && (
                        <>
                          <input
                            name="number"
                            placeholder={t("Bus number", "رقم الحافلة")}
                            required
                          />
                          <input
                            name="capacity"
                            type="number"
                            min="1"
                            max="200"
                            placeholder={t("Capacity", "السعة")}
                            required
                          />
                        </>
                      )}
                      {(kind === "stops" || kind === "routes") && (
                        <input
                          name="name"
                          placeholder={t("Name", "الاسم")}
                          required
                        />
                      )}
                      {kind === "stops" && (
                        <>
                          <input
                            name="lat"
                            type="number"
                            step="any"
                            min="-90"
                            max="90"
                            placeholder="Latitude"
                            required
                          />
                          <input
                            name="lng"
                            type="number"
                            step="any"
                            min="-180"
                            max="180"
                            placeholder="Longitude"
                            required
                          />
                        </>
                      )}
                      {kind === "routes" && (
                        <label className="field">
                          {t("Stops in order", "المحطات بالترتيب")}
                          <select name="stops" multiple required>
                            {data.stops.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                      {kind === "trips" && (
                        <>
                          <select name="route" required>
                            <option value="">{t("Route", "المسار")}</option>
                            {data.routes.map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                          <select name="bus" required>
                            <option value="">{t("Bus", "الحافلة")}</option>
                            {data.buses.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.bus_number}
                              </option>
                            ))}
                          </select>
                          <input
                            name="driver"
                            placeholder={t(
                              "Driver UUID (optional)",
                              "معرف السائق (اختياري)",
                            )}
                          />
                          <input
                            name="departure"
                            type="datetime-local"
                            required
                          />
                          <select name="status">
                            <option value="planned">{t("Planned", "مخططة")}</option>
                            <option value="active">{t("Active", "نشطة")}</option>
                          </select>
                        </>
                      )}
                      <button className="primary" disabled={busy}>
                        {t("Create", "إنشاء")}
                      </button>
                    </form>
                  </section>
                ))}
              </div>
              <TripEditor
                trips={data.trips}
                t={t}
                onSaved={async () => {
                  await load();
                  setMessage(t("Trip saved.", "تم حفظ الرحلة."));
                }}
                onError={setMessage}
              />
              <ManagementEditor
                data={data}
                t={t}
                onSaved={async () => {
                  await load();
                  setMessage(t("Changes saved.", "تم حفظ التغييرات."));
                }}
                onError={setMessage}
              />
              <button className="outline" onClick={() => action(load)}>
                {t("Refresh data", "تحديث البيانات")}
              </button>
            </main>
          )}
        </>
      )}
    </>
  );
}
