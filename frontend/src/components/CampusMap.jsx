import React from "react";
import { Icon } from "./Icon";

function SchematicMap({ route, stationName, t }) {
  const points = route.stops.map((_, i) => [
    17 + (61 * i) / (route.stops.length - 1),
    73 - (44 * i) / (route.stops.length - 1),
  ]);
  const path = points
    .map(([x, y], i) => `${i ? "L" : "M"} ${x * 10} ${y * 7}`)
    .join(" ");
  return (
    <section
      className="map-panel"
      aria-label={t("Illustrative campus map", "خريطة توضيحية للحرم")}
    >
      <svg
        className="map-art"
        viewBox="0 0 1000 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="grid"
            width="110"
            height="90"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-18)"
          >
            <rect width="110" height="90" fill="#e9eee4" />
            <rect
              x="12"
              y="12"
              width="78"
              height="58"
              rx="9"
              fill="#dce5d7"
              stroke="#d3dece"
            />
            <path d="M0 0H110 M0 0V90" stroke="#fff" strokeWidth="10" />
          </pattern>
        </defs>
        <rect width="1000" height="700" fill="url(#grid)" />
        <path
          d="M-40 470 Q180 380 320 430 T630 330 T1050 200"
          fill="none"
          stroke="#c6d5c8"
          strokeWidth="40"
        />
        <path
          d="M-40 470 Q180 380 320 430 T630 330 T1050 200"
          fill="none"
          stroke="#fffdf3"
          strokeWidth="31"
        />
        <path
          d="M110 -20 Q170 150 350 230 T560 470 T680 740 M760 -30 Q650 140 710 300 T930 730"
          fill="none"
          stroke="#fffdf4"
          strokeWidth="20"
        />
        <path
          d="M0 610 Q200 520 330 610 T610 690 L0 700Z M820 0 Q800 95 910 135 L1000 100 V0Z"
          fill="#c6dfbd"
        />
        <path
          d={path}
          fill="none"
          stroke="#fff"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={path}
          fill="none"
          stroke={route.color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map(([x, y], i) => (
          <g key={i} transform={`translate(${x * 10} ${y * 7})`}>
            <circle r="12" fill="white" stroke={route.color} strokeWidth="5" />
            <rect
              x="16"
              y="-18"
              width={Math.max(90, stationName(route.stops[i]).length * 10 + 24)}
              height="36"
              rx="8"
              fill="white"
              opacity=".96"
            />
            <text
              x="27"
              y="6"
              fontSize="18"
              fill="#213c32"
              fontFamily="Arial, sans-serif"
            >
              {stationName(route.stops[i])}
            </text>
          </g>
        ))}
        <g transform="translate(455 365)">
          <circle r="27" fill={route.color} stroke="white" strokeWidth="5" />
          <g
            transform="translate(-13 -13) scale(1.1)"
            fill="none"
            stroke="white"
            strokeWidth="2"
          >
            <rect x="4" y="3" width="16" height="16" rx="4" />
            <path d="M4 12h16M7 19v3m10-3v3M8 16h1m6 0h1" />
          </g>
        </g>
      </svg>
      <div className="map-caption">
        <Icon name="map" />
        <span>{t("Campus map · illustrative", "خريطة الحرم · توضيحية")}</span>
      </div>
      <div className="map-legend">
        <span className="dot" style={{ background: route.color }} />
        {t("Bus", "الحافلة")} <bdi>{route.bus}</bdi>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Illustrative coordinates for the prototype. Replace with surveyed stops from the API.
const coordinates = [
  [31.9824, 35.8706],
  [31.9829, 35.8695],
  [31.984, 35.8691],
  [31.9851, 35.8695],
  [31.9818, 35.8696],
  [31.9811, 35.87],
  [31.9805, 35.8707],
  [31.982, 35.8718],
  [31.9813, 35.872],
  [31.9806, 35.8724],
];

export function CampusMap(props) {
  const { route, stationName, t } = props;
  const host = useRef(null);
  const [schematic, setSchematic] = useState(false);
  useEffect(() => {
    if (schematic || !host.current) return;
    const map = L.map(host.current, {
      scrollWheelZoom: false,
      zoomControl: false,
    }).setView(coordinates[route.stops[0]], 16);
    L.control.zoom({ position: "topright" }).addTo(map);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    const points = route.stops.map((id) => coordinates[id]);
    L.polyline(points, { color: route.color, weight: 5 }).addTo(map);
    route.stops.forEach((id) => {
      const label = document.createElement("span");
      label.textContent = stationName(id);
      L.circleMarker(coordinates[id], {
        radius: 7,
        color: route.color,
        weight: 3,
        fillColor: "#fff",
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip(label);
    });
    const busIcon = L.divIcon({
      className: "bus-marker",
      html: "<span>●</span>",
      iconSize: [30, 30],
    });
    L.marker(points[1], { icon: busIcon })
      .addTo(map)
      .bindTooltip(t("Sample bus", "حافلة تجريبية"));
    map.fitBounds(L.latLngBounds(points), { padding: [45, 45], maxZoom: 17 });
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(host.current);
    return () => {
      resize.disconnect();
      map.remove();
    };
  }, [route, stationName, t, schematic]);
  if (schematic)
    return (
      <div className="map-wrap">
        <SchematicMap {...props} />
        <button
          className="map-switch outline"
          onClick={() => setSchematic(false)}
        >
          {t("Street map", "خريطة الشوارع")}
        </button>
      </div>
    );
  return (
    <section
      className="map-panel map-wrap"
      aria-label={t("Bus map", "خريطة الحافلة")}
    >
      <div ref={host} className="leaflet-host" />
      <div className="map-caption">
        <Icon name="map" />
        {t("Campus map · sample route", "خريطة الحرم · مسار تجريبي")}
      </div>
      <button className="map-switch outline" onClick={() => setSchematic(true)}>
        {t("Diagram view", "عرض تخطيطي")}
      </button>
      <div className="map-legend">
        <span className="dot" style={{ background: route.color }} />
        {t("Bus", "الحافلة")} <bdi>{route.bus}</bdi>
      </div>
    </section>
  );
}
