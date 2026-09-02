import L from 'leaflet';

// Fix for default Leaflet icon paths in React/Vite builds
delete L.Icon.Default.prototype._getIconUrl;

export const createSeverityMarkerIcon = (severity = 'medium', isSelected = false) => {
  const colors = {
    critical: '#ef4444', // Red
    high: '#f97316',     // Orange
    medium: '#f59e0b',   // Yellow/Amber
    low: '#10b981'       // Green
  };

  const color = colors[severity?.toLowerCase()] || '#3b82f6';
  const size = isSelected ? 36 : 28;

  const svgHtml = `
    <div style="
      position: relative;
      width: ${size}px;
      height: ${size}px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        position: absolute;
        width: 100%;
        height: 100%;
        background-color: ${color};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 4px 10px rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background-color: white;
          border-radius: 50%;
        "></div>
      </div>
      ${isSelected ? `<div style="
        position: absolute;
        width: ${size + 14}px;
        height: ${size + 14}px;
        border: 2px dashed ${color};
        border-radius: 50%;
        animation: spin 3s linear infinite;
      "></div>` : ''}
    </div>
  `;

  return L.divIcon({
    html: svgHtml,
    className: 'custom-leaflet-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
};

export const getPinIconBySeverity = (severity, isSelected) => createSeverityMarkerIcon(severity, isSelected);

export const citizenLocationPinIcon = L.divIcon({
  html: `
    <div style="
      position: relative;
      width: 32px;
      height: 32px;
      background: #2563eb;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 15px rgba(37,99,235,0.8);
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="width: 8px; height: 8px; background: white; border-radius: 50%;"></div>
    </div>
  `,
  className: 'citizen-pin',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});
