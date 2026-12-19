import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export function LiveMap({ stops, location }) {
  const host = useRef(null);
  useEffect(() => {
    if (!host.current) return;
    const map = L.map(host.current).setView([31.98, 35.87], 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    const points = stops
      .filter((s) => s.latitude != null && s.longitude != null)
      .map((s) => [s.latitude, s.longitude]);
    if (points.length) {
      L.polyline(points, { color: "#00634b", weight: 5 }).addTo(map);
      stops
        .filter((s) => s.latitude != null && s.longitude != null)
        .forEach((s) => {
          const label = document.createElement("span");
          label.textContent = s.name;
          L.circleMarker([s.latitude, s.longitude], {
            radius: 7,
            color: "#00634b",
            fillColor: "white",
            fillOpacity: 1,
          })
            .addTo(map)
            .bindTooltip(label);
        });
    }
    if (location) points.push([location.latitude, location.longitude]);
    if (points.length)
      map.fitBounds(L.latLngBounds(points), { padding: [35, 35], maxZoom: 17 });
    if (location)
      L.circleMarker([location.latitude, location.longitude], {
        radius: 12,
        color: "white",
        weight: 3,
        fillColor: "#00634b",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip("Bus");
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [stops, location]);
  return (
    <div className="map-panel">
      <div ref={host} className="leaflet-host" />
    </div>
  );
}
