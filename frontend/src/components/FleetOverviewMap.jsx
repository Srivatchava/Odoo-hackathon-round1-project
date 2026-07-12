// Dashboard.jsx
// NOTE:
// Install dependencies:
// npm install react-leaflet leaflet
// import "leaflet/dist/leaflet.css";
//
// Replace ONLY the "Live Fleet Overview" placeholder section in your current
// Dashboard.jsx with the code below.

import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import L from "leaflet";
import { Truck } from "lucide-react";

// Create a custom truck icon (or replace iconUrl with your own PNG)
const truckIcon = new L.DivIcon({
  html: `<div style="
      width:30px;
      height:30px;
      background:#2563EB;
      border-radius:50%;
      display:flex;
      align-items:center;
      justify-content:center;
      color:white;
      font-size:16px;
      box-shadow:0 4px 10px rgba(0,0,0,.25);
    ">🚚</div>`,
  className: "",
  iconSize: [30, 30],
});

const fleet = [
  {
    id: 1,
    vehicle: "MH12 AB 1234",
    driver: "Rahul Sharma",
    status: "In Transit",
    position: [17.3850, 78.4867],
    route: [
      [17.3850, 78.4867],
      [16.5062, 80.6480],
    ],
  },
  {
    id: 2,
    vehicle: "KA01 EF 9012",
    driver: "Arjun Kumar",
    status: "Delayed",
    position: [16.95, 79.45],
    route: [
      [15.9129, 79.7400],
      [17.3850, 78.4867],
    ],
  },
];

export default function FleetOverviewMap() {
  return (
    <div className="relative h-[290px] overflow-hidden rounded-xl">
      <MapContainer
        center={[16.9,79.2]}
        zoom={7}
        scrollWheelZoom={false}
        className="h-full w-full rounded-xl"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {fleet.map((truck) => (
          <Polyline
            key={truck.id + "-line"}
            positions={truck.route}
            pathOptions={{
              color: truck.status === "Delayed" ? "#F59E0B" : "#2563EB",
              weight: 5,
            }}
          />
        ))}

        {fleet.map((truck) => (
          <Marker
            key={truck.id}
            position={truck.position}
            icon={truckIcon}
          >
            <Popup>
              <strong>{truck.vehicle}</strong>
              <br />
              Driver: {truck.driver}
              <br />
              Status: {truck.status}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="absolute right-4 top-4 z-[1000] w-40 rounded-xl border border-white/70 bg-white/90 p-3 shadow-lg backdrop-blur">
        <div className="flex justify-between py-1 text-xs">
          <span>🟢 On Route</span><b>98</b>
        </div>
        <div className="flex justify-between py-1 text-xs">
          <span>🟡 Delayed</span><b>21</b>
        </div>
        <div className="flex justify-between py-1 text-xs">
          <span>🔵 Idle</span><b>15</b>
        </div>
        <div className="flex justify-between py-1 text-xs">
          <span>⚪ Offline</span><b>08</b>
        </div>
      </div>
    </div>
  );
}
