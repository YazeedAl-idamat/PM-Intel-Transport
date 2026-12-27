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
    const routePoints = stops
      .filter((s) => s.latitude != null && s.longitude != null)
      .map((s) => [s.latitude, s.longitude]);
    if (routePoints.length) {
      L.polyline(routePoints, { color: "#00634b", weight: 5 }).addTo(map);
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
    // Keep the viewport focused on the planned UJ route. A stale or distant
    // GPS reading should not pull the whole map away from both route roads.
    const viewportPoints = routePoints.length
      ? routePoints
      : location
        ? [[location.latitude, location.longitude]]
        : [];
    if (viewportPoints.length)
      map.fitBounds(L.latLngBounds(viewportPoints), { padding: [35, 35], maxZoom: 17 });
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
    // Leaflet measures its container before fonts/grid direction finish
    // settling, especially when the page switches to Arabic RTL. Recompute
    // the viewport once after the first paint without panning unexpectedly.
    const refreshSize = window.setTimeout(() => map.invalidateSize({ pan: false }), 0);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(refreshSize);
      map.remove();
    };
  }, [stops, location]);
  return (
    <div className="map-panel">
      <div ref={host} className="leaflet-host" />
    </div>
  );
}
