import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function MapView({ source, destination, routes, recommendation, userLocation, hazards }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layersGroupRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      // Initialize Leaflet Map centered at default coordinates
      const defaultLat = source ? source.lat : 13.0827;
      const defaultLng = source ? source.lng : 80.2707;
      
      const map = L.map(mapRef.current, {
        center: [defaultLat, defaultLng],
        zoom: 12,
        zoomControl: false
      });

      // Dark Mode CartoDB Tile Layer for modern visual aesthetic
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);

      L.control.zoom({ position: 'topright' }).addTo(map);

      mapInstanceRef.current = map;
      layersGroupRef.current = L.layerGroup().addTo(map);
    }
  }, []);

  // Update map markers and route polylines whenever routes/source/dest change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layersGroup = layersGroupRef.current;

    if (!map || !layersGroup) return;

    layersGroup.clearLayers();

    const bounds = [];

    // Custom Icon Creators
    const createCustomIcon = (emoji, color) => {
      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="
          background-color: ${color};
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.4);
          border: 2px solid white;
        ">${emoji}</div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });
    };

    // 1. Source Marker
    if (source && source.lat && source.lng) {
      const srcMarker = L.marker([source.lat, source.lng], {
        icon: createCustomIcon('🟢', '#10b981')
      }).bindPopup(`<b>Source Location</b><br/>${source.name || 'Start Point'}`);
      layersGroup.addLayer(srcMarker);
      bounds.push([source.lat, source.lng]);
    }

    // 2. Destination Marker
    if (destination && destination.lat && destination.lng) {
      const destMarker = L.marker([destination.lat, destination.lng], {
        icon: createCustomIcon('🏁', '#ef4444')
      }).bindPopup(`<b>Destination</b><br/>${destination.name || 'End Point'}`);
      layersGroup.addLayer(destMarker);
      bounds.push([destination.lat, destination.lng]);
    }

    // 3. User GPS Marker
    if (userLocation && userLocation.lat && userLocation.lng) {
      const userMarker = L.marker([userLocation.lat, userLocation.lng], {
        icon: createCustomIcon('📍', '#3b82f6')
      }).bindPopup(`<b>Your Current Location</b>`);
      layersGroup.addLayer(userMarker);
    }

    // 4. Render Route Polylines
    if (routes && routes.length > 0) {
      const recIndex = recommendation ? recommendation.recommended_index : 0;

      routes.forEach((route, idx) => {
        const isSafest = idx === recIndex;
        const color = isSafest ? '#10b981' : (route.risk?.color || '#f59e0b');
        const weight = isSafest ? 7 : 4;
        const opacity = isSafest ? 0.95 : 0.65;
        const dashArray = !isSafest && route.risk?.risk_level === 'High' ? '8, 8' : null;

        if (route.geometry && route.geometry.length > 0) {
          const polyline = L.polyline(route.geometry, {
            color: color,
            weight: weight,
            opacity: opacity,
            dashArray: dashArray,
            lineCap: 'round',
            lineJoin: 'round'
          });

          polyline.bindPopup(`
            <div style="font-family: sans-serif; padding: 4px;">
              <h4 style="margin: 0 0 4px 0; color: ${color};">${route.name} ${isSafest ? '🛡️ (SAFEST)' : ''}</h4>
              <p style="margin: 2px 0;"><b>Distance:</b> ${route.distance_km} km</p>
              <p style="margin: 2px 0;"><b>Est. Time:</b> ${route.duration_min} mins</p>
              <p style="margin: 2px 0;"><b>Risk Score:</b> ${route.risk?.risk_score}/100 (${route.risk?.risk_level})</p>
            </div>
          `);

          layersGroup.addLayer(polyline);

          route.geometry.forEach(pt => bounds.push(pt));
        }
      });
    }

    // 5. Add Hazard Overlay Markers
    if (hazards && hazards.length > 0) {
      hazards.forEach(h => {
        const hazardMarker = L.marker([h.lat, h.lng], {
          icon: createCustomIcon('⚠️', '#f59e0b')
        }).bindPopup(`<b>Hazard Alert: ${h.hazard_type}</b><br/>${h.description}`);
        layersGroup.addLayer(hazardMarker);
      });
    }

    // Auto-fit map bounds to encompass source, destination, and routes
    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [source, destination, routes, recommendation, userLocation, hazards]);

  return (
    <div className="map-container-wrapper">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}
