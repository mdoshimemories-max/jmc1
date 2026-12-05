// Placeholder image system — generates deterministic SVG data URIs for products.
// To swap with real photos later, replace the `image` fields in products.ts
// with real URLs (e.g. from a CDN) and remove this file's usage in ProductImage.

const palette: Record<string, { bg: string; fg: string; accent: string }> = {
  pipes: { bg: '#E6F4FC', fg: '#2A86C0', accent: '#3AA0DC' },
  fittings: { bg: '#F0F8FD', fg: '#18527D', accent: '#3AA0DC' },
  valves: { bg: '#EDE8F4', fg: '#4A4A6A', accent: '#6B7AB8' },
  'sanitary-ware': { bg: '#F5F7FA', fg: '#5A6470', accent: '#9BD3EF' },
  'bathroom-fixtures': { bg: '#E6F4FC', fg: '#2A86C0', accent: '#3AA0DC' },
  'plumbing-accessories': { bg: '#F0F8FD', fg: '#1F6A9E', accent: '#3AA0DC' },
};

const svgIcons: Record<string, string> = {
  pipes: '<rect x="40" y="80" width="120" height="40" rx="6" fill="FILL"/><circle cx="40" cy="100" r="20" fill="ACCENT"/><circle cx="40" cy="100" r="12" fill="BG"/>',
  fittings: '<path d="M60 100 L60 70 L100 70 L100 60 L140 60 L140 100 Z" fill="FILL" rx="6"/>',
  valves: '<circle cx="100" cy="100" r="30" fill="FILL"/><circle cx="100" cy="100" r="14" fill="ACCENT"/><rect x="96" y="50" width="8" height="25" fill="FILL"/>',
  'sanitary-ware': '<path d="M50 80 Q50 60 70 60 L130 60 Q150 60 150 80 L145 130 Q145 140 135 140 L65 140 Q55 140 55 130 Z" fill="FILL"/><ellipse cx="100" cy="90" rx="35" ry="12" fill="BG"/>',
  'bathroom-fixtures': '<rect x="85" y="55" width="30" height="50" rx="4" fill="FILL"/><path d="M85 105 Q85 120 100 120 Q115 120 115 105" stroke="ACCENT" stroke-width="4" fill="none"/><rect x="95" y="110" width="10" height="15" fill="FILL"/>',
  'plumbing-accessories': '<ellipse cx="100" cy="110" rx="45" ry="35" fill="FILL"/><ellipse cx="100" cy="100" rx="35" ry="22" fill="ACCENT" opacity="0.3"/><rect x="85" y="60" width="30" height="20" rx="4" fill="FILL"/>',
};

export function placeholderImage(category: string, label: string, seed = 0): string {
  const p = palette[category] || palette.pipes;
  const icon = svgIcons[category] || svgIcons.pipes;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">
    <rect width="200" height="200" fill="${p.bg}"/>
    ${icon.replace(/FILL/g, p.fg).replace(/ACCENT/g, p.accent).replace(/BG/g, p.bg)}
    <text x="100" y="175" font-family="Inter,sans-serif" font-size="11" fill="${p.fg}" text-anchor="middle" opacity="0.6">${label}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function heroImage(label: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" width="1200" height="500">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#23262B"/><stop offset="100%" stop-color="#2E323A"/>
    </linearGradient></defs>
    <rect width="1200" height="500" fill="url(#g)"/>
    <path d="M0 350 Q300 300 600 350 T1200 350 L1200 500 L0 500 Z" fill="#3AA0DC" opacity="0.15"/>
    <path d="M0 380 Q300 330 600 380 T1200 380 L1200 500 L0 500 Z" fill="#3AA0DC" opacity="0.25"/>
    <text x="100" y="200" font-family="Poppins,sans-serif" font-size="48" font-weight="700" fill="white">${label}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
