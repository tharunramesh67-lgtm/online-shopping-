import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet marker icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
};

// Component to dynamically update map view when position changes externally
const MapUpdater = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView(position, map.getZoom(), { animate: true });
    }
  }, [position, map]);
  return null;
};

const MapPicker = ({ initialPosition, onPositionChange, onAddressFetch }) => {
  // Default to New Delhi if no position
  const [position, setPosition] = useState(initialPosition || { lat: 28.6139, lng: 77.2090 });

  useEffect(() => {
    if (initialPosition) {
      setPosition(initialPosition);
    }
  }, [initialPosition]);

  const handleSetPosition = async (newPos) => {
    setPosition(newPos);
    if (onPositionChange) onPositionChange(newPos);

    if (onAddressFetch) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${newPos.lat}&lon=${newPos.lng}`);
        const data = await res.json();
        
        if (data && data.address) {
          const address = data.address;
          const addressLine = address.road || address.suburb || address.neighbourhood || address.residential || address.hamlet || data.name || '';
          const district = address.city || address.town || address.state_district || address.county || address.municipality || '';
          const state = address.state || address.region || '';
          const pincode = address.postcode || '';
          
          onAddressFetch({ addressLine, district, state, pincode });
        }
      } catch (error) {
        console.error("Reverse geocoding failed:", error);
      }
    }
  };

  return (
    <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 z-0 relative">
      <MapContainer 
        center={position} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} setPosition={handleSetPosition} />
        <MapUpdater position={position} />
      </MapContainer>
    </div>
  );
};

export default MapPicker;
