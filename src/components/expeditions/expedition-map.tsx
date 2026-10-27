'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Waypoint {
  lat: number;
  lon: number;
  name: string;
}

export interface ExpeditionMapItem {
  id: string;
  code: string;
  title: string;
  season: string;
  region: 'ANTARCTICA' | 'ARCTIC' | 'SOUTHERN_OCEAN' | 'HIMALAYAS';
  leadScientist: string;
  vesselName: string;
  waypointsJson: Waypoint[];
  recoveredCoresCount: number;
  dataPayloadGb: number;
}

interface ExpeditionMapProps {
  expeditions: ExpeditionMapItem[];
  selectedExpedition: ExpeditionMapItem | null;
  onSelectExpedition: (exp: ExpeditionMapItem) => void;
}

// Region Color Mapping matching Stitch tokens
const REGION_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  ANTARCTICA: { bg: '#006783', border: '#72d2fa', text: '#ffffff' },
  ARCTIC: { bg: '#006b5f', border: '#3cddc7', text: '#ffffff' },
  SOUTHERN_OCEAN: { bg: '#1e40af', border: '#60a5fa', text: '#ffffff' },
  HIMALAYAS: { bg: '#7c3aed', border: '#c084fc', text: '#ffffff' },
};

export default function ExpeditionMap({
  expeditions,
  selectedExpedition,
  onSelectExpedition,
}: ExpeditionMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [-20, 45],
        zoom: 2,
        minZoom: 1,
        maxZoom: 18,
        zoomControl: true,
        attributionControl: true,
      });

      // Free OpenStreetMap Standard Tiles (No API key required, zero watermarks, high-contrast land & ocean)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Render Markers and Waypoint Polyline
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    const routeLayer = routeLayerRef.current;

    if (!map || !markersLayer || !routeLayer) return;

    markersLayer.clearLayers();
    routeLayer.clearLayers();

    const allCoords: [number, number][] = [];

    expeditions.forEach((exp) => {
      const waypoints = (exp.waypointsJson as Waypoint[]) || [];
      if (waypoints.length === 0) return;

      waypoints.forEach((w) => allCoords.push([w.lat, w.lon]));

      const colors = REGION_COLORS[exp.region] || REGION_COLORS.ANTARCTICA;
      const isSelected = selectedExpedition?.id === exp.id;

      // Primary destination or last waypoint
      const mainPoint = waypoints[waypoints.length - 1] || waypoints[0];

      // Custom HTML Marker Icon
      const customIcon = L.divIcon({
        className: 'custom-expedition-marker',
        html: `
          <div style="
            width: ${isSelected ? '32px' : '26px'};
            height: ${isSelected ? '32px' : '26px'};
            background-color: ${colors.bg};
            border: 2px solid ${isSelected ? '#ffffff' : colors.border};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 12px ${isSelected ? colors.border : 'rgba(0,0,0,0.5)'};
            cursor: pointer;
            transition: all 0.2s ease;
          ">
            <span style="
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background-color: ${colors.border};
            "></span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([mainPoint.lat, mainPoint.lon], { icon: customIcon });

      marker.bindTooltip(
        `<strong>${exp.code}</strong><br/>${exp.title}<br/><em>${mainPoint.name}</em>`,
        { direction: 'top', className: 'leaflet-polar-tooltip' }
      );

      marker.on('click', () => {
        onSelectExpedition(exp);
      });

      markersLayer.addLayer(marker);

      // If selected, draw waypoints polyline
      if (isSelected && waypoints.length > 1) {
        const latLngs = waypoints.map((w) => [w.lat, w.lon] as [number, number]);
        const polyline = L.polyline(latLngs, {
          color: colors.bg,
          weight: 4,
          dashArray: '8, 6',
          opacity: 0.95,
        });
        routeLayer.addLayer(polyline);

        // Also add high-contrast dots for all intermediate waypoints
        waypoints.forEach((wp, wIdx) => {
          const wpDot = L.circleMarker([wp.lat, wp.lon], {
            radius: 5,
            fillColor: colors.bg,
            color: '#ffffff',
            weight: 2,
            fillOpacity: 1,
          });
          wpDot.bindTooltip(`Step ${wIdx + 1}: ${wp.name}`);
          routeLayer.addLayer(wpDot);
        });

        // Pan to selected route
        map.panTo([mainPoint.lat, mainPoint.lon], { animate: true });
      }
    });

    // Fit map bounds on initial load so ALL markers (including Antarctica and Svalbard) are visible
    if (!selectedExpedition && allCoords.length > 0) {
      try {
        const bounds = L.latLngBounds(allCoords);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 5 });
      } catch (e) {
        console.warn('fitBounds warning:', e);
      }
    }
  }, [expeditions, selectedExpedition, onSelectExpedition]);

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden bg-[#071524]">
      {/* Container */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[500px] z-0" />

      {/* Cartographic Inset Controls (Top Left) */}
      <div className="absolute top-4 left-4 z-10 bg-[#091d33]/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 text-white font-mono text-[11px] flex items-center gap-2 shadow-lg">
        <span className="w-2 h-2 rounded-full bg-tertiary-fixed animate-ping" />
        <span className="text-[#72d2fa] font-bold">WGS-84 POLAR COORDINATE ENGINE</span>
        <span className="text-white/40">|</span>
        <span className="text-white/80">{expeditions.length} Field Campaigns Active</span>
      </div>

      {/* Non-obstructing Realm Legend (Top Right - Keeps bottom Antarctica markers completely free) */}
      <div className="absolute top-4 right-4 z-10 bg-[#091d33]/90 backdrop-blur-md px-3 py-2 rounded-xl border border-white/10 text-white font-mono text-[10px] flex items-center gap-3 shadow-lg flex-wrap max-w-xs md:max-w-none">
        <span className="text-white/50 uppercase tracking-wider font-bold">Realm Key:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#006783] border border-[#72d2fa]" />
          <span>Antarctica</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#006b5f] border border-[#3cddc7]" />
          <span>Arctic</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1e40af] border border-[#60a5fa]" />
          <span>Southern Ocean</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7c3aed] border border-[#c084fc]" />
          <span>Himalaya</span>
        </div>
      </div>
    </div>
  );
}
