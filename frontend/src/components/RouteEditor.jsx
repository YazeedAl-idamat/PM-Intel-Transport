import React, { useState } from "react";
import { stations } from "../services/demo";

export function RouteEditor({ route, station, t, onSave }) {
  const [stops, setStops] = useState([...route.stops]);
  const [next, setNext] = useState("");
  const move = (i, delta) => {
    const result = [...stops];
    [result[i], result[i + delta]] = [result[i + delta], result[i]];
    setStops(result);
  };
  return (
    <>
      <h2>{t("Edit route stops", "تعديل محطات المسار")}</h2>
      <p>
        {t(
          "Arrange the existing campus stops in travel order.",
          "رتب محطات الحرم الحالية حسب اتجاه الرحلة.",
        )}
      </p>
      <ol className="edit-stops">
        {stops.map((id, i) => (
          <li key={id}>
            <span>{station(id)}</span>
            <button
              aria-label={t("Move up", "تحريك لأعلى")}
              disabled={i === 0}
              onClick={() => move(i, -1)}
            >
              ↑
            </button>
            <button
              aria-label={t("Move down", "تحريك لأسفل")}
              disabled={i === stops.length - 1}
              onClick={() => move(i, 1)}
            >
              ↓
            </button>
            <button
              aria-label={t("Remove stop", "إزالة المحطة")}
              disabled={stops.length <= 2}
              onClick={() => setStops(stops.filter((s) => s !== id))}
            >
              ×
            </button>
          </li>
        ))}
      </ol>
      <label className="field">
        {t("Add stop", "إضافة محطة")}
        <select value={next} onChange={(e) => setNext(e.target.value)}>
          <option value="">{t("Select a stop", "اختر محطة")}</option>
          {stations.map(
            (_, id) =>
              !stops.includes(id) && (
                <option key={id} value={id}>
                  {station(id)}
                </option>
              ),
          )}
        </select>
      </label>
      <button
        className="outline"
        disabled={next === "" || stops.includes(Number(next))}
        onClick={() => {
          setStops([...stops, Number(next)]);
          setNext("");
        }}
      >
        {t("Add", "إضافة")}
      </button>
      <button className="primary" onClick={() => onSave(stops)}>
        {t("Save route", "حفظ المسار")}
      </button>
    </>
  );
}
