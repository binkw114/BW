import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Plus, Minus, LocateFixed, Layers, Maximize, Radio } from 'lucide-react';
import { useFleet, useTelemetry } from '../../contexts/FleetContext';
import { IconButton } from '../common/WorkspaceUI';

const escapeHtml = (value) =>
  String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

// shortcut: defaults to CARTO Voyager public tiles; set VITE_MAP_TILE_URL (MapTiler/Stadia/Protomaps R2) before production school launch
const STREET_TILE_URL =
  import.meta.env.VITE_MAP_TILE_URL ||
  'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const STREET_TILE_ATTRIBUTION =
  import.meta.env.VITE_MAP_TILE_ATTRIBUTION ||
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

function MapControls({ bus, route, allFleet }) {
  const map = useMap();
  const [following, setFollowing] = useState(false);
  const fit = () => {
    setFollowing(false);
    const points = allFleet || route;
    if (points?.length) map.fitBounds(points, { padding: [60, 65], maxZoom: 15, animate: false });
  };
  useEffect(() => { fit(); }, [bus.id, !!allFleet]);
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    const onDrag = () => setFollowing(false);
    map.on('dragstart', onDrag);
    return () => { observer.disconnect(); map.off('dragstart', onDrag); };
  }, [map]);
  useEffect(() => {
    if (following) map.panTo([bus.currentLat, bus.currentLng], { animate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches, duration: 0.35 });
  }, [bus.currentLat, bus.currentLng, following, map]);
  return <div className="map-controls">
    <div className="map-control-group"><IconButton label="Zoom in" onClick={() => map.zoomIn()}><Plus size={19} /></IconButton><IconButton label="Zoom out" onClick={() => map.zoomOut()}><Minus size={19} /></IconButton></div>
    <IconButton label="Show full route" onClick={fit}><Maximize size={18} /></IconButton>
    <IconButton label="Follow bus" aria-pressed={following} className={following ? 'is-following' : ''} onClick={() => { setFollowing(!following); if (!following) map.setView([bus.currentLat, bus.currentLng], 16); }}><LocateFixed size={19} /></IconButton>
  </div>;
}
const busIcon = (bus) => L.divIcon({
  className: 'vehicle-icon',
  html: '<div class="vehicle-label">' + escapeHtml(bus.busNumber?.replace('Rescue ', '')) + '</div><div class="vehicle-marker"><img src="/bus_topdown.png" alt="" style="transform:rotate(' + (Number(bus.heading) || 0) + 'deg)" /></div>',
  iconSize: [66, 82], iconAnchor: [33, 60],
});
const stopIcon = (index, selected) => L.divIcon({
  className: 'waypoint-icon', html: '<span class="waypoint' + (selected ? ' selected' : '') + '">' + (Number(index) + 1) + '</span>',
  iconSize: [24, 24], iconAnchor: [12, 12],
});

export default function LiveMap({ height = '100%', showAllFleet = false, focusedBusId = 'bus-04', onSelectBus }) {
  const { stops, selectedStudent } = useFleet();
  const { fleet, rescueBusAssigned } = useTelemetry();
  const [satellite, setSatellite] = useState(false);
  const activeBus = fleet.find((b) => b.id === (rescueBusAssigned && focusedBusId === 'bus-04' ? 'bus-22' : focusedBusId)) || fleet[0];
  const route = activeBus.polyline || [];
  const fleetPoints = useMemo(() => showAllFleet ? fleet.map((b) => [b.currentLat, b.currentLng]) : null, [showAllFleet, fleet]);
  const routeColor = activeBus.status === 'BREAKDOWN' ? '#b44747' : activeBus.status === 'TRAFFIC_DELAY' ? '#BF820F' : '#0E6973';
  return <div className="live-map" style={{ height }} aria-label="Live school bus route map">
    <MapContainer center={[activeBus.currentLat, activeBus.currentLng]} zoom={14} zoomControl={false} scrollWheelZoom={false} style={{ width: '100%', height: '100%' }}>
      <TileLayer key={satellite ? 'satellite' : 'street'} url={satellite ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' : STREET_TILE_URL} attribution={satellite ? '&copy; Esri' : STREET_TILE_ATTRIBUTION} subdomains={satellite ? '' : 'abcd'} maxZoom={19} />
      {route.length > 1 && <><Polyline positions={route} pathOptions={{ color: '#fff', weight: 8, opacity: 0.95 }} /><Polyline positions={route} pathOptions={{ color: routeColor, weight: 4, opacity: 0.95, lineCap: 'round' }} /></>}
      {stops.map((stop, index) => <Marker key={stop.id} position={[stop.lat, stop.lng]} icon={stopIcon(index, stop.id === selectedStudent?.stopId)}><Popup><strong>{stop.name}</strong><p>Scheduled pickup: {stop.scheduledPickup}</p></Popup></Marker>)}
      {(showAllFleet ? fleet : [activeBus]).map((bus) => (
        <Marker
          key={bus.id}
          position={[bus.currentLat, bus.currentLng]}
          icon={busIcon(bus)}
          eventHandlers={{
            click: () => {
              if (onSelectBus) onSelectBus(bus.id);
            }
          }}
        >
          <Popup><strong>{bus.busNumber} · {bus.plate}</strong><p>{bus.assignedTeacher} · {bus.currentSpeed} km/h</p></Popup>
        </Marker>
      ))}
      <MapControls bus={activeBus} route={route} allFleet={fleetPoints} />
    </MapContainer>
    <div className="map-live-label"><span className="status-dot" /><Radio size={14} />{showAllFleet ? 'Fleet locations' : 'Live location'}<span className="map-live-divider" />Simulated GPS</div>
    <button className="map-layers" aria-pressed={satellite} onClick={() => setSatellite(!satellite)}><Layers size={17} />{satellite ? 'Street map' : 'Satellite'}</button>
    <div className="map-legend"><span /><span>Route {activeBus.routeId?.replace('route-0', '') || '4'}</span><i /><span>Pickup stop</span></div>
  </div>;
}
