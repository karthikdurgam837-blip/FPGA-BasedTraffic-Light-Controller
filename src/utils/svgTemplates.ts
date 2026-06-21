import { ProductType } from "../types";

export function getProductSvgString(type: ProductType, color: string): string {
  // We return pristine vector XML chains representing each product,
  // matching our high-fidelity designs exactly, so the high-resolution canvas exporter
  // can draw them sharp at any size scale.
  
  switch (type) {
    case "tshirt":
      return `<svg viewBox="0 0 500 500" width="1500" height="1500" xmlns="http://www.w3.org/2000/svg">
        <path d="M 120 70 C 150 70, 180 90, 250 90 C 320 90, 350 70, 380 70 L 470 140 C 460 180, 410 200, 390 190 L 390 450 C 390 470, 110 470, 110 450 L 110 190 C 90 200, 40 180, 30 140 Z" fill="${color}" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round" />
        <path d="M 110 190 C 130 200, 130 240, 130 280 L 130 440 C 120 445, 115 440, 110 435 Z" fill="#000000" opacity="0.12" />
        <path d="M 390 190 C 370 200, 370 240, 370 280 L 370 440 C 380 445, 385 440, 390 435 Z" fill="#000000" opacity="0.12" />
        <path d="M 180 70 C 180 110, 320 110, 320 70 C 320 85, 180 85, 180 70 Z" fill="#000000" opacity="0.15" />
        <path d="M 175 70 C 175 115, 325 115, 325 70" fill="none" stroke="#1e293b" stroke-width="2.5" />
        <path d="M 110 190 L 30 140 M 390 190 L 470 140" stroke="#1e293b" stroke-width="2" opacity="0.4" />
        <path d="M 250 120 C 300 120, 340 180, 340 280 C 340 380, 280 430, 250 430 C 220 430, 160 380, 160 280 C 160 180, 200 120, 250 120 Z" fill="#ffffff" opacity="0.08" />
        <path d="M 140 400 C 170 410, 210 405, 230 420" fill="none" stroke="#000000" stroke-width="2" opacity="0.07" />
        <path d="M 360 390 C 320 410, 290 400, 270 425" fill="none" stroke="#000000" stroke-width="2" opacity="0.07" />
        <path d="M 150 150 C 180 170, 190 200, 180 230" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.1" />
      </svg>`;

    case "hoodie":
      return `<svg viewBox="0 0 500 500" width="1500" height="1500" xmlns="http://www.w3.org/2000/svg">
        <path d="M 130 90 C 180 100, 320 100, 370 90 L 460 160 C 450 200, 400 210, 370 200 L 370 420 C 370 450, 130 450, 130 420 L 130 200 C 100 210, 50 200, 40 160 Z" fill="${color}" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round" />
        <rect x="130" y="420" width="240" height="25" rx="5" fill="${color}" stroke="#1e293b" stroke-width="3" />
        <line x1="160" y1="422" x2="160" y2="443" stroke="#000000" stroke-width="1.5" opacity="0.15" />
        <line x1="250" y1="422" x2="250" y2="443" stroke="#000000" stroke-width="1.5" opacity="0.15" />
        <line x1="340" y1="422" x2="340" y2="443" stroke="#000000" stroke-width="1.5" opacity="0.15" />
        <path d="M 170 340 L 330 340 L 320 405 C 320 410, 180 410, 180 405 Z" fill="${color}" stroke="#1e293b" stroke-width="2.5" />
        <path d="M 170 340 L 195 380" stroke="#1e293b" stroke-width="2" />
        <path d="M 330 340 L 305 380" stroke="#1e293b" stroke-width="2" />
        <path d="M 180 100 C 140 40, 190 20, 250 20 C 310 20, 360 40, 320 100 C 290 120, 210 120, 180 100 Z" fill="${color}" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round" />
        <path d="M 210 93 C 180 80, 190 40, 250 40 C 310 40, 320 80, 290 93 C 270 105, 230 105, 210 93 Z" fill="#000000" opacity="0.25" />
        <path d="M 225 93 C 220 110, 225 150, 220 170" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" />
        <path d="M 275 93 C 280 110, 275 140, 280 165" fill="none" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round" />
        <circle cx="220" cy="170" r="3.5" fill="#f1f5f9" />
        <circle cx="280" cy="165" r="3.5" fill="#f1f5f9" />
        <path d="M 130 200 L 90 320 C 100 325, 110 320, 115 310 Z" fill="#000000" opacity="0.08" />
        <path d="M 370 200 L 410 320 C 400 325, 390 320, 385 310 Z" fill="#000000" opacity="0.08" />
      </svg>`;

    case "mug":
      return `<svg viewBox="0 0 500 500" width="1500" height="1500" xmlns="http://www.w3.org/2000/svg">
        <path d="M 340 160 C 440 160, 440 340, 340 340 C 390 310, 390 190, 340 160 Z" fill="${color}" stroke="#1e293b" stroke-width="3.5" stroke-linejoin="round" />
        <path d="M 350 190 C 400 190, 400 310, 350 310 C 375 280, 375 220, 350 190 Z" fill="#090d16" opacity="0.15" />
        <rect x="140" y="120" width="220" height="260" rx="20" fill="${color}" stroke="#1e293b" stroke-width="4" />
        <ellipse cx="250" cy="120" rx="110" ry="25" fill="${color}" stroke="#1e293b" stroke-width="3.5" />
        <ellipse cx="250" cy="120" rx="102" ry="18" fill="#000000" opacity="0.12" />
        <path d="M 160 145 C 160 160, 160 340, 160 355" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity="0.3" />
        <path d="M 320 145 C 340 170, 340 330, 320 355" fill="none" stroke="#000000" stroke-width="12" stroke-linecap="round" opacity="0.15" />
        <path d="M 150 370 C 200 395, 300 395, 350 370" fill="none" stroke="#000000" stroke-width="3" opacity="0.15" />
      </svg>`;

    case "totebag":
      return `<svg viewBox="0 0 500 500" width="1500" height="1500" xmlns="http://www.w3.org/2000/svg">
        <path d="M 180 200 C 180 50, 220 50, 220 200" fill="none" stroke="#374151" stroke-width="14" stroke-linecap="round" />
        <path d="M 280 200 C 280 50, 320 50, 320 200" fill="none" stroke="#374151" stroke-width="14" stroke-linecap="round" />
        <path d="M 110 180 L 390 180 C 400 370, 385 460, 370 460 L 130 460 C 115 460, 100 370, 110 180 Z" fill="${color}" stroke="#1e293b" stroke-width="4" stroke-linejoin="round" />
        <path d="M 110 200 L 390 200" stroke="#1e293b" stroke-width="2.5" opacity="0.8" />
        <path d="M 150 200 L 155 450" stroke="#000000" stroke-width="3" opacity="0.04" />
        <path d="M 250 200 L 250 460" stroke="#000000" stroke-width="4" opacity="0.04" />
        <path d="M 350 200 L 345 450" stroke="#000000" stroke-width="3" opacity="0.04" />
        <path d="M 210 200 C 230 250, 220 380, 250 450" fill="none" stroke="#000000" stroke-width="20" opacity="0.05" />
      </svg>`;

    case "phonecase":
      return `<svg viewBox="0 0 500 500" width="1500" height="1500" xmlns="http://www.w3.org/2000/svg">
        <rect x="140" y="60" width="220" height="380" rx="35" fill="${color}" stroke="#1e293b" stroke-width="4" />
        <rect x="148" y="68" width="204" height="364" rx="27" fill="none" stroke="#ffffff" stroke-width="3.5" opacity="0.25" />
        <rect x="165" y="85" width="75" height="75" rx="12" fill="#0f172a" stroke="#1e293b" stroke-width="2.5" />
        <circle cx="202.5" cy="105" r="14" fill="#020617" />
        <circle cx="202.5" cy="140" r="14" fill="#020617" />
        <circle cx="180" cy="122.5" r="5" fill="#fef08a" />
        <path d="M 144 190 Q 220 180, 240 62 L 260 62 Q 240 200, 144 210 Z" fill="#ffffff" opacity="0.2" />
        <path d="M 144 320 Q 250 310, 310 63 L 325 63 Q 260 330, 144 340 Z" fill="#ffffff" opacity="0.12" />
      </svg>`;

    default:
      return "";
  }
}
