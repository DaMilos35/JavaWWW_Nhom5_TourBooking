import React from 'react';
import { FaMapMarkerAlt, FaDirections } from 'react-icons/fa';

/**
 * Reusable Google Maps Embed component (no paid API key required)
 * with direct Google Maps directions link.
 */
export default function GoogleMapEmbed({
  query = 'TP. Hồ Chí Minh, Việt Nam',
  title = 'Vị trí trên bản đồ',
  subtitle = '',
  height = 280,
}) {
  const encodedQuery = encodeURIComponent(query);
  const embedUrl = `https://maps.google.com/maps?q=${encodedQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          padding: '12px 16px',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#0f172a', fontSize: '0.95rem' }}>
            <FaMapMarkerAlt style={{ color: '#ef4444' }} />
            <span>{title}</span>
          </div>
          {subtitle && (
            <p style={{ margin: '2px 0 0 22px', fontSize: '0.82rem', color: '#64748b' }}>
              {subtitle}
            </p>
          )}
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            borderRadius: '8px',
            background: '#eff6ff',
            color: '#1d4ed8',
            fontWeight: 600,
            fontSize: '0.82rem',
            textDecoration: 'none',
            border: '1px solid #bfdbfe',
          }}
        >
          <FaDirections /> Mở chỉ đường Google Maps
        </a>
      </div>
      <iframe
        title={title}
        src={embedUrl}
        width="100%"
        height={height}
        style={{ border: 0, display: 'block' }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
