import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export function TripEditor({ trips, t, onSaved, onError }) {
  const [drivers, setDrivers] = useState([]);
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const trip = trips.find((x) => x.id === id);
  useEffect(() => {
    api("/drivers")
      .then(setDrivers)
      .catch((e) => onError(e.message));
  }, [onError]);
  const save = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const rows = await api("/trips/" + id, {
        method: "PATCH",
        body: {
          driver_id: f.get("driver") || null,
          status: f.get("status"),
          departure_at: new Date(f.get("departure")).toISOString(),
        },
      });
      if (!rows?.length) throw new Error("Trip unavailable or access denied.");
      await onSaved();
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const localTime = (value) => {
    const date = new Date(value);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };
  return (
    <section className="card">
      <h2>{t("Manage trips", "إدارة الرحلات")}</h2>
      <select value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">{t("Select trip", "اختر رحلة")}</option>
        {trips.map((x) => (
          <option key={x.id} value={x.id}>
            {x.buses?.bus_number} · {new Date(x.departure_at).toLocaleString()}
          </option>
        ))}
      </select>
      {trip && (
        <form key={id} className="auth-form" onSubmit={save}>
          <label className="field">
            {t("Driver", "السائق")}
            <select name="driver" defaultValue={trip.driver_id || ""}>
              <option value="">{t("Unassigned", "غير مخصص")}</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.id}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t("Status", "الحالة")}
            <select name="status" defaultValue={trip.status}>
              {["planned", "active", "completed", "cancelled"].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t("Departure", "المغادرة")}
            <input
              type="datetime-local"
              name="departure"
              defaultValue={localTime(trip.departure_at)}
              required
            />
          </label>
          <button className="primary" disabled={busy}>
            {t("Save trip", "حفظ الرحلة")}
          </button>
        </form>
      )}
    </section>
  );
}
