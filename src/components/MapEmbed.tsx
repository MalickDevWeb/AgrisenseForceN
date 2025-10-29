import React from 'react';

interface MapEmbedProps {
  lat: number;
  lon: number;
  zoom?: number;
  height?: string;
}

export default function MapEmbed({ lat, lon, zoom = 13, height = '300px' }: MapEmbedProps) {
  // bbox for embed (small box around the marker)
  const delta = 0.02;
  const bbox = `${lon - delta},${lat - delta},${lon + delta},${lat + delta}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(
    bbox,
  )}&layer=mapnik&marker=${encodeURIComponent(lat)},${encodeURIComponent(lon)}`;

  const osmLink = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${zoom}/${lat}/${lon}`;

  return (
    <div className="rounded-md overflow-hidden border">
      <iframe
        title="OpenStreetMap"
        src={src}
        style={{ border: 0, width: '100%', height }}
        loading="lazy"
      />
      <div className="px-2 py-1 text-xs text-muted-foreground bg-background/50 flex justify-end">
        <a href={osmLink} target="_blank" rel="noreferrer" className="underline">
          Ouvrir dans OpenStreetMap
        </a>
      </div>
    </div>
  );
}
