import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { VIETNAM_34_PROVINCES, VIETNAM_ISLANDS } from '../../utils/vietnam34Provinces';

const TILE_LAYERS = {
  voyager: {
    label: 'Bản đồ Sáng (Vietmap/OSM)',
    url: import.meta.env.VITE_VIETMAP_API_KEY
      ? `https://maps.vietmap.vn/api/tm/{z}/{x}/{y}.png?apikey=${import.meta.env.VITE_VIETMAP_API_KEY}`
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri / Vietmap / OpenStreetMap',
  },
  osm: {
    label: 'Bản đồ Chi Tiết',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    label: 'Ảnh Vệ Tinh',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
};

/**
 * Bản đồ tương tác Leaflet hỗ trợ 3 chế độ:
 * - 'provinces': Bản đồ 34 tỉnh/thành Việt Nam + Hoàng Sa & Trường Sa
 * - 'fleet': Giám sát lộ trình toàn bộ đội xe (routes + markers)
 * - 'tour': Lộ trình điểm khởi hành → điểm đến của 1 tour
 */
export default function VietnamInteractiveMap({
  mode = 'provinces',
  height = '330px',
  selectedProvinceId,
  onSelectProvince,
  fleetRoutes = [],
  selectedVehicleId,
  onSelectVehicle,
  tourRoute,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const tileLayerRef = useRef(null);
  const [tileStyle, setTileStyle] = useState('voyager');
  const [routeMetrics, setRouteMetrics] = useState(null);

  // Khởi tạo map 1 lần
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [16.0, 106.8],
      zoom: 5,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    const initialLayer = L.tileLayer(TILE_LAYERS.voyager.url, {
      attribution: TILE_LAYERS.voyager.attribution,
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileLayerRef.current = initialLayer;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Đổi nền Tilemap khi người dùng chọn style
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_LAYERS[tileStyle] || TILE_LAYERS.voyager;
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 18,
    }).addTo(map);
  }, [tileStyle]);

  // Vẽ markers & routes theo mode
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mode === 'provinces') {
      // Quần đảo Hoàng Sa & Trường Sa
      VIETNAM_ISLANDS.forEach((isl) => {
        L.circleMarker([isl.lat, isl.lng], {
          radius: 5,
          color: '#ff5e1f',
          fillColor: '#fde047',
          fillOpacity: 0.95,
          weight: 2,
        })
          .bindTooltip(isl.name, { permanent: false, direction: 'top' })
          .addTo(group);
      });

      // 34 tỉnh/thành
      VIETNAM_34_PROVINCES.forEach((prov) => {
        const isActive = prov.id === selectedProvinceId;
        const marker = L.circleMarker([prov.lat, prov.lng], {
          radius: isActive ? 9 : 5.5,
          color: isActive ? '#fde047' : '#ffffff',
          fillColor: isActive ? '#ff5e1f' : '#0194F3',
          fillOpacity: 0.95,
          weight: isActive ? 3 : 1.5,
        }).addTo(group);

        marker.bindTooltip(`<b>${prov.name}</b><br/>${prov.badge}`, { direction: 'top' });
        marker.on('click', () => {
          onSelectProvince?.(prov);
        });
      });

      const activeProv = VIETNAM_34_PROVINCES.find((p) => p.id === selectedProvinceId);
      if (activeProv) {
        map.panTo([activeProv.lat, activeProv.lng], { animate: true });
      }
    } else if (mode === 'fleet') {
      const bounds = [];
      fleetRoutes.forEach((v) => {
        const isSelected = v.id === selectedVehicleId;
        if (Array.isArray(v.coords) && v.coords.length >= 2) {
          L.polyline(v.coords, {
            color: isSelected ? '#ff5e1f' : '#0194F3',
            weight: isSelected ? 4.5 : 2.5,
            opacity: isSelected ? 0.95 : 0.65,
            dashArray: isSelected ? null : '6 6',
          }).addTo(group);

          const currentPos = v.coords[v.coords.length - 1];
          bounds.push(...v.coords);

          const marker = L.circleMarker(currentPos, {
            radius: isSelected ? 10 : 7,
            color: '#ffffff',
            fillColor: isSelected ? '#ff5e1f' : '#0194F3',
            fillOpacity: 1,
            weight: 2.5,
          }).addTo(group);

          marker.bindPopup(
            `<b>🚌 ${v.plate}</b> (${v.type})<br/>${v.route}<br/><i>${v.ownerName}</i><br/>Tài xế: ${v.driver}`
          );
          marker.on('click', () => onSelectVehicle?.(v));
        }
      });
      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 7 });
      }
    } else if (mode === 'tour' && tourRoute) {
      const points = Array.isArray(tourRoute.waypoints) && tourRoute.waypoints.length >= 2
        ? tourRoute.waypoints
        : [
            { name: '🏨 Khách sạn / Điểm đón đoàn', coords: tourRoute.hotelCoords || tourRoute.depCoords, kind: 'hotel' },
            { name: `📍 ${tourRoute.destLabel || 'Điểm tham quan'}`, coords: tourRoute.destCoords, kind: 'stop' },
          ].filter((p) => Array.isArray(p.coords));

      if (points.length === 0) return;

      points.forEach((pt, idx) => {
        const isHotel = pt.kind === 'hotel' || idx === 0;
        const marker = L.circleMarker(pt.coords, {
          radius: isHotel ? 8 : 8.5,
          color: isHotel ? '#ffffff' : '#fde047',
          fillColor: isHotel ? '#16a34a' : '#ff5e1f',
          fillOpacity: 1,
          weight: 2.5,
        }).addTo(group);
        marker.bindPopup(`<b>${isHotel ? pt.name : `Điểm ${idx}: ${pt.name}`}</b>`);
        if (isHotel || idx === points.length - 1) {
          marker.bindTooltip(isHotel ? '🏨 Khách sạn' : pt.name, {
            permanent: false,
            direction: isHotel ? 'bottom' : 'top',
          });
        }
      });

      const allCoords = points.map((p) => p.coords);
      map.fitBounds(allCoords, { padding: [42, 42], maxZoom: 13 });

      if (points.length >= 2) {
        let cancelled = false;
        const coordQuery = points.map((p) => `${p.coords[1]},${p.coords[0]}`).join(';');
        setRouteMetrics(null);
        fetch(`https://router.project-osrm.org/route/v1/driving/${coordQuery}?overview=full&geometries=geojson`)
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (cancelled) return;
            const route = data?.routes?.[0];
            if (route?.geometry?.coordinates?.length >= 2) {
              const roadLatLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
              L.polyline(roadLatLngs, {
                color: '#0194F3',
                weight: 4.5,
                opacity: 0.92,
              }).addTo(group);
              map.fitBounds(roadLatLngs, { padding: [36, 36], maxZoom: 14 });
              setRouteMetrics({
                km: (route.distance / 1000).toFixed(1),
                mins: Math.max(5, Math.round(route.duration / 60)),
              });
            } else {
              L.polyline(allCoords, { color: '#0194F3', weight: 4, opacity: 0.85 }).addTo(group);
            }
          })
          .catch(() => {
            if (!cancelled) {
              L.polyline(allCoords, { color: '#0194F3', weight: 4, opacity: 0.85 }).addTo(group);
            }
          });
        return () => {
          cancelled = true;
        };
      }
    }
  }, [mode, selectedProvinceId, fleetRoutes, selectedVehicleId, tourRoute, onSelectProvince, onSelectVehicle]);

  return (
    <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', border: '1px solid #cbd5e1', height }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />
      {mode !== 'tour' && (
        <div style={{
          position: 'absolute', top: '10px', right: '10px', zIndex: 400,
          display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.94)',
          padding: '4px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(15,23,42,0.15)'
        }}>
          {Object.entries(TILE_LAYERS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTileStyle(key)}
              style={{
                border: 'none', borderRadius: '6px', padding: '4px 8px',
                fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                background: tileStyle === key ? '#0194F3' : 'transparent',
                color: tileStyle === key ? '#fff' : '#334155',
              }}
            >
              {cfg.label}
            </button>
          ))}
        </div>
      )}
      {mode === 'tour' && routeMetrics && (
        <div style={{
          position: 'absolute', bottom: '10px', left: '10px', zIndex: 400,
          background: 'rgba(15, 23, 42, 0.88)', color: '#fff',
          padding: '5px 10px', borderRadius: '8px', fontSize: '0.74rem', fontWeight: 600,
          boxShadow: '0 2px 8px rgba(15,23,42,0.22)'
        }}>
          🚌 Lộ trình xe dẫn đoàn: ~{routeMetrics.km} km · ~{routeMetrics.mins} phút
        </div>
      )}
    </div>
  );
}
