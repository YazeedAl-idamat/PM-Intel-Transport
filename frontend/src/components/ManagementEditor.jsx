import React, { useState } from "react";
import { api } from "../services/api";

export function ManagementEditor({ data, t, onSaved, onError }) {
  const [kind, setKind] = useState("buses");
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const item = data[kind].find((x) => x.id === id);
  const save = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    let body;
    if (kind === "buses")
      body = {
        bus_number: f.get("number"),
        capacity: Number(f.get("capacity")),
      };
    else if (kind === "stops")
      body = {
        name: f.get("name"),
        latitude: Number(f.get("lat")),
        longitude: Number(f.get("lng")),
      };
    else body = { name: f.get("name") };
    setBusy(true);
    try {
      const rows = await api("/" + kind + "/" + id, { method: "PATCH", body });
      if (!rows?.length)
        throw new Error("Record unavailable or access denied.");
      await onSaved();
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="card">
      <h2>{t("Edit existing records", "تعديل السجلات الحالية")}</h2>
      <select
        value={kind}
        onChange={(e) => {
          setKind(e.target.value);
          setId("");
        }}
      >
        <option value="buses">{t("Buses", "الحافلات")}</option>
        <option value="stops">{t("Stops", "المحطات")}</option>
        <option value="routes">{t("Routes", "المسارات")}</option>
      </select>
      <select value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">{t("Select record", "اختر سجلًا")}</option>
        {data[kind].map((x) => (
          <option key={x.id} value={x.id}>
            {x.bus_number || x.name}
          </option>
        ))}
      </select>
      {item && (
        <form className="auth-form" key={kind + id} onSubmit={save}>
          {kind === "buses" ? (
            <>
              <label className="field">
                {t("Bus number", "رقم الحافلة")}
                <input name="number" defaultValue={item.bus_number} required />
              </label>
              <label className="field">
                {t("Capacity", "السعة")}
                <input
                  name="capacity"
                  type="number"
                  min="1"
                  max="200"
                  defaultValue={item.capacity}
                  required
                />
              </label>
            </>
          ) : (
            <label className="field">
              {t("Name", "الاسم")}
              <input name="name" defaultValue={item.name} required />
            </label>
          )}
          {kind === "stops" && (
            <>
              <label className="field">
                {t("Latitude", "خط العرض")}
                <input
                  name="lat"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  defaultValue={item.latitude}
                  required
                />
              </label>
              <label className="field">
                {t("Longitude", "خط الطول")}
                <input
                  name="lng"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  defaultValue={item.longitude}
                  required
                />
              </label>
            </>
          )}
          <button className="primary" disabled={busy}>
            {t("Save changes", "حفظ التغييرات")}
          </button>
        </form>
      )}
    </section>
  );
}
