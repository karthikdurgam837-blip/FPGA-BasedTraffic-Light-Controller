import React, { useRef, useState, useEffect } from "react";
import { MockupProduct, LogoSettings } from "../types";
import ProductSvg from "./ProductSvg";
import { Move, RefreshCw, ZoomIn, Eye, RotateCw } from "lucide-react";

interface InteractiveCanvasProps {
  product: MockupProduct;
  productColor: string;
  logoUrl: string | null;
  settings: LogoSettings;
  onChangeSettings: (settings: Partial<LogoSettings>) => void;
  showSafeZone: boolean;
  aiBackgroundUrl: string | null;
  useAiBackground: boolean;
}

export default function InteractiveCanvas({
  product,
  productColor,
  logoUrl,
  settings,
  onChangeSettings,
  showSafeZone,
  aiBackgroundUrl,
  useAiBackground,
}: InteractiveCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const safeZoneRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, settingsX: 0, settingsY: 0 });

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    // Only drag with left click or touch
    if (e.type === "mousedown" && (e as React.MouseEvent).button !== 0) return;
    if (!logoUrl) return;

    e.preventDefault();
    const clientX = e.type === "touchstart" 
      ? (e as React.TouchEvent).touches[0].clientX 
      : (e as React.MouseEvent).clientX;
    const clientY = e.type === "touchstart" 
      ? (e as React.TouchEvent).touches[0].clientY 
      : (e as React.MouseEvent).clientY;

    setIsDragging(true);
    setDragStart({
      x: clientX,
      y: clientY,
      settingsX: settings.x,
      settingsY: settings.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging || !safeZoneRef.current) return;

      const clientX = e.type === "touchmove" 
        ? (e as TouchEvent).touches[0].clientX 
        : (e as MouseEvent).clientX;
      const clientY = e.type === "touchmove" 
        ? (e as TouchEvent).touches[0].clientY 
        : (e as MouseEvent).clientY;

      const deltaX = clientX - dragStart.x;
      const deltaY = clientY - dragStart.y;

      const safeZoneRect = safeZoneRef.current.getBoundingClientRect();
      
      // Convert physical pixel delta to percentage delta within the Safe Print Zone
      const pctDeltaX = (deltaX / safeZoneRect.width) * 100;
      const pctDeltaY = (deltaY / safeZoneRect.height) * 100;

      // Bound delta to stay within reasonable limits
      const newX = Math.max(-100, Math.min(100, dragStart.settingsX + pctDeltaX));
      const newY = Math.max(-100, Math.min(100, dragStart.settingsY + pctDeltaY));

      onChangeSettings({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      window.addEventListener("touchmove", handleMouseMove, { passive: false });
      window.addEventListener("touchend", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleMouseMove);
      window.removeEventListener("touchend", handleMouseUp);
    };
  }, [isDragging, dragStart, onChangeSettings]);

  // Construct Logo Inline Styles
  const logoStyle: React.CSSProperties = {
    position: "absolute",
    left: `calc(50% + ${settings.x}%)`,
    top: `calc(50% + ${settings.y}%)`,
    width: "100%",
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transform: `translate(-50%, -50%) rotate(${settings.rotation}deg) scale(${settings.scale}) scaleX(${settings.flipH ? -1 : 1}) scaleY(${settings.flipV ? -1 : 1})`,
    opacity: settings.opacity,
    mixBlendMode: settings.blendMode,
    cursor: isDragging ? "grabbing" : "grab",
    transition: isDragging ? "none" : "transform 0.05s ease-out, opacity 0.15s ease",
    userSelect: "none",
  };

  return (
    <div className="relative w-full aspect-square md:aspect-auto md:h-full flex flex-col items-center justify-center p-6 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden group shadow-2xl">
      {/* Background Visual: studio ambient glow or AI-generated photorealistic environment */}
      <div className="absolute inset-0 select-none overflow-hidden duration-700 ease-in-out">
        {useAiBackground && aiBackgroundUrl ? (
          <div className="w-full h-full relative">
            <img
              src={aiBackgroundUrl}
              alt="AI-generated mockup Backdrop"
              className="w-full h-full object-cover transition-opacity duration-500 scale-100 group-hover:scale-102 transition-transform duration-[4000ms]"
              referrerPolicy="no-referrer"
            />
            {/* Ambient overlay to combine the overlay nicely */}
            <div className="absolute inset-0 bg-slate-950/20 mix-blend-multiply" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
          </div>
        ) : (
          /* High-end minimalist studio check design with radiant core glow */
          <div className="w-full h-full bg-slate-950 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1.5px,transparent_1.5px)] [background-size:24px_24px] opacity-20" />
            {/* Large radial spot glow representing studio lighting */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] h-[85%] rounded-full bg-indigo-500/10 blur-[130px] animate-pulse duration-[6000ms]" />
          </div>
        )}
      </div>

      {/* Main product representation canvas container */}
      <div
        id="product-mockup-frame"
        ref={containerRef}
        className="relative w-full max-w-[420px] aspect-square flex items-center justify-center z-10 transition-transform duration-500 hover:scale-[1.02]"
      >
        {/* Render physical product SVG with dynamic base coloring */}
        <div className={`w-full h-full flex items-center justify-center ${useAiBackground && aiBackgroundUrl ? 'opacity-90 saturate-105 drop-shadow-2xl' : 'drop-shadow-3xl'}`}>
          <ProductSvg type={product.id} color={productColor} />
        </div>

        {/* Safe Printable bounding Area container */}
        <div
          ref={safeZoneRef}
          style={{
            position: "absolute",
            top: `${product.safeZone.top}%`,
            left: `${product.safeZone.left}%`,
            width: `${product.safeZone.width}%`,
            height: `${product.safeZone.height}%`,
          }}
          className={`rounded-lg transition-all duration-300 ${
            showSafeZone 
              ? "border border-dashed border-emerald-400 bg-emerald-500/5 shadow-inner" 
              : "border border-transparent"
          }`}
        >
          {/* Label for safe print area */}
          {showSafeZone && (
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-emerald-500/90 text-[10px] uppercase tracking-widest font-mono text-slate-950 font-bold px-2 py-0.5 rounded shadow">
              Print Safe Area
            </div>
          )}

          {/* Logo element overlays direct on standard layout */}
          {logoUrl ? (
            <div
              ref={logoRef}
              style={logoStyle}
              onMouseDown={handleMouseDown}
              onTouchStart={handleMouseDown}
              className="group/logo relative"
            >
              <img
                src={logoUrl}
                alt="Uploaded Logo element"
                className="max-w-full max-h-full object-contain pointer-events-none select-none"
                style={{ imageRendering: "auto" }}
                referrerPolicy="no-referrer"
              />

              {/* Show active resize outline triggers around logo when hovering or adjusting */}
              <div className="absolute inset-[-8px] border border-indigo-400 border-dashed rounded opacity-0 group-hover/logo:opacity-100 transition-opacity pointer-events-none">
                <div className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-indigo-400 rounded-full" />
                <div className="absolute top-0 right-0 translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-indigo-400 rounded-full" />
                <div className="absolute bottom-0 left-0 -translate-x-1/2 translate-y-1/2 w-2.5 h-2.5 bg-indigo-400 rounded-full" />
                <div className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2.5 h-2.5 bg-indigo-400 rounded-full" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-[9px] text-white px-1.5 py-0.5 rounded flex items-center gap-1 shadow-lg font-mono tracking-tighter">
                  <Move size={8} /> Drag to Center
                </div>
              </div>
            </div>
          ) : (
            /* Warning callout: logo has not been uploaded yet */
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center cursor-default">
              <div className="w-10 h-10 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-1 text-indigo-400 animate-pulse">
                <Eye size={18} />
              </div>
              <p className="text-[11px] font-mono font-medium text-slate-400 leading-tight">
                Placement Window
              </p>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[120px] leading-tight">
                Upload or generate your brand logo to view
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Control overlay footer HUD */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between bg-slate-950/80 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-3 shadow-lg text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          <span className="font-mono text-slate-300 font-medium">
            {product.name}
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {useAiBackground && aiBackgroundUrl ? "AI Backdrop active" : "Standard Backdrop"}
          </span>
        </div>

        {logoUrl && (
          <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-lg">
              <RotateCw size={10} className="text-indigo-400" /> Rotations: {Math.round(settings.rotation)}°
            </span>
            <span className="flex items-center gap-1 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-lg">
              <ZoomIn size={10} className="text-emerald-400" /> Scale: {settings.scale.toFixed(1)}x
            </span>
          </div>
        )}
      </div>

      {/* Decorative brand corner accents */}
      <div className="absolute top-4 left-4 font-mono text-[9px] text-slate-600 transition-opacity pointer-events-none select-none">
        MOCKUP RENDER STAGE // v1.1
      </div>
      <div className="absolute top-4 right-4 font-mono text-[9px] text-slate-600 transition-opacity pointer-events-none select-none">
        SCALE CORRECTION ACTIVE
      </div>
    </div>
  );
}
