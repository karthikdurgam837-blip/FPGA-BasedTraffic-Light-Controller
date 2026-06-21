import React, { useState } from "react";
import { MockupProduct, LogoSettings, PRODUCTS } from "./types";
import InteractiveCanvas from "./components/InteractiveCanvas";
import ControlPanel from "./components/ControlPanel";
import { PRESET_LOGOS } from "./components/PresetLogos";
import { getProductSvgString } from "./utils/svgTemplates";
import { 
  Sparkles, Layers, Info, CheckCircle2, ShieldCheck, 
  HelpCircle, MonitorSmartphone, Cpu, BookOpen, AlertCircle
} from "lucide-react";

export default function App() {
  // Application Primary State Engine
  const [selectedProduct, setSelectedProduct] = useState<MockupProduct>(PRODUCTS[0]);
  const [productColor, setProductColor] = useState<string>(PRODUCTS[0].defaultColor);
  
  // Default to Cosmic Apex preset logo so the app starts fully populated! (Premium user experience)
  const [logoUrl, setLogoUrl] = useState<string | null>(PRESET_LOGOS[0].svgDataUrl);
  
  const [logoSettings, setLogoSettings] = useState<LogoSettings>({
    x: 0,
    y: 0,
    scale: 0.9,
    rotation: 0,
    opacity: 1.0,
    blendMode: "normal",
    flipH: false,
    flipV: false
  });

  const [showSafeZone, setShowSafeZone] = useState<boolean>(true);
  const [aiBackgroundUrl, setAiBackgroundUrl] = useState<string | null>(null);
  const [useAiBackground, setUseAiBackground] = useState<boolean>(false);

  // System state overlays (loaders / progress models)
  const [isExporting, setIsExporting] = useState(false);
  const [showFaqModal, setShowFaqModal] = useState(false);

  // Logo Settings modifier
  const handleUpdateLogoSettings = (newSettings: Partial<LogoSettings>) => {
    setLogoSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // High Resolution Double-Buffered Canvas Exporter
  const handleDownloadMockup = async () => {
    try {
      setIsExporting(true);
      
      // We build a pristine 1500 x 1500 high-density printing target canvas
      const canvas = document.createElement("canvas");
      canvas.width = 1500;
      canvas.height = 1500;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D canvas context.");
      }

      // 1. Draw Background Frame
      if (useAiBackground && aiBackgroundUrl) {
        // Draw user generated photorealistic scenery with crossOrigin flag to prevent tainted error
        const bgImg = new Image();
        bgImg.crossOrigin = "anonymous";
        bgImg.src = aiBackgroundUrl;
        
        await new Promise<void>((resolve, reject) => {
          bgImg.onload = () => {
            ctx.drawImage(bgImg, 0, 0, 1500, 1500);
            resolve();
          };
          bgImg.onerror = () => reject(new Error("Failed to load environment background image"));
        });
      } else {
        // High-end elegant deep studio lighting background
        const gradient = ctx.createRadialGradient(750, 750, 150, 750, 750, 1100);
        gradient.addColorStop(0, "#0f172a"); // Indigo/slate dark core
        gradient.addColorStop(1, "#020617"); // Obsidian velvet borders
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1500, 1500);
      }

      // 2. Compile & Draw stand-alone high-res vector product SVG
      const svgStr = getProductSvgString(selectedProduct.id, productColor);
      // Clean convert to URL acceptable XML format
      const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
      
      const productImg = new Image();
      await new Promise<void>((resolve, reject) => {
        productImg.onload = () => {
          // Draw centralized on our 1500px stage (centered at 75% size to leave elegant visual borders)
          const renderSize = 1100;
          const renderOffset = (1500 - renderSize) / 2; // 200px borders
          ctx.drawImage(productImg, renderOffset, renderOffset, renderSize, renderSize);
          resolve();
        };
        productImg.onerror = () => reject(new Error("Failed to compile high-fidelity SVG geometry"));
        productImg.src = svgDataUrl;
      });

      // 3. Superimpose custom logo element at exact settings and coordinates
      if (logoUrl) {
        const logoImg = new Image();
        logoImg.crossOrigin = "anonymous";
        logoImg.src = logoUrl;
        
        await new Promise<void>((resolve, reject) => {
          logoImg.onload = () => {
            const productPixelSize = 1100;
            const productOffset = 200;

            // Compute exact pixel safe print zone boundaries from percentage properties
            const pxLeft = (selectedProduct.safeZone.left / 100) * productPixelSize;
            const pxTop = (selectedProduct.safeZone.top / 100) * productPixelSize;
            const pxWidth = (selectedProduct.safeZone.width / 100) * productPixelSize;
            const pxHeight = (selectedProduct.safeZone.height / 100) * productPixelSize;

            const absoluteSafeZoneX = productOffset + pxLeft;
            const absoluteSafeZoneY = productOffset + pxTop;

            const safeZoneCenterX = absoluteSafeZoneX + pxWidth / 2;
            const safeZoneCenterY = absoluteSafeZoneY + pxHeight / 2;

            // Offset based on X, Y modifiers inside LogoSettings structure (scale is relative % from safe zone core center)
            const absoluteLogoCenterX = safeZoneCenterX + (logoSettings.x / 100) * pxWidth;
            const absoluteLogoCenterY = safeZoneCenterY + (logoSettings.y / 100) * pxHeight;

            // Preserve width-height proportions relative to safe zone dimensions
            const logoAspect = logoImg.naturalWidth / logoImg.naturalHeight;
            let drawW = pxWidth * logoSettings.scale;
            let drawH = drawW / logoAspect;

            // Safety limit: if height exceeds boundaries, fit proportionally
            if (drawH > pxHeight * logoSettings.scale) {
              drawH = pxHeight * logoSettings.scale;
              drawW = drawH * logoAspect;
            }

            // Save state context
            ctx.save();

            // Set general opacity
            ctx.globalAlpha = logoSettings.opacity;

            // Translate matrix to logo origin centerpoint
            ctx.translate(absoluteLogoCenterX, absoluteLogoCenterY);

            // Apply rotation in radians
            ctx.rotate((logoSettings.rotation * Math.PI) / 180);

            // Apply direction scale flips
            ctx.scale(logoSettings.flipH ? -1 : 1, logoSettings.flipV ? -1 : 1);

            // Set blend compositions
            const blendModesMapping: Record<string, GlobalCompositeOperation> = {
              normal: "source-over",
              multiply: "multiply",
              screen: "screen",
              overlay: "overlay"
            };
            ctx.globalCompositeOperation = blendModesMapping[logoSettings.blendMode] || "source-over";

            // Draw logo image offset by half-sizes so rotation anchors around the custom center
            ctx.drawImage(logoImg, -drawW / 2, -drawH / 2, drawW, drawH);

            // Restore canvas coordinate tree
            ctx.restore();
            resolve();
          };
          logoImg.onerror = () => reject(new Error("Failed to render design overlay on print canvas"));
        });
      }

      // 4. Trigger browser prompt download hook
      const outputDataUrl = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `mockup-${selectedProduct.id}-${Date.now()}.png`;
      downloadLink.href = outputDataUrl;
      downloadLink.click();
      
    } catch (error: any) {
      console.error("Export Error:", error);
      alert("Unable to export high-definition image: " + (error.message || error));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      
      {/* 1. Sleek Navigation Header */}
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-slate-900 px-6 py-4 flex items-center justify-between select-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-400 rotate-12" />
            </div>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
              Logo Mockup Customizer
              <span className="bg-indigo-950 text-indigo-400 text-[9px] px-2 py-0.5 rounded-full font-mono border border-indigo-800/60">
                PRO STUDIO
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">
              VECTORS & IMAGEN AI CALIBRATED SYSTEM
            </p>
          </div>
        </div>

        {/* Action Header menu widgets */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowFaqModal(true)}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors font-mono"
          >
            <HelpCircle size={14} className="text-indigo-400" /> Learn Core Workflows
          </button>
          
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-mono">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-300">Server Online</span>
          </div>
        </div>
      </header>

      {/* 2. Primary Workspace Panel */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full p-4 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch h-full">
        
        {/* Left Aspect: The Interactive Canvas Stage (Column size: 7 on desktop) */}
        <section className="md:col-span-7 flex flex-col justify-between" id="visualizer-stage-column">
          <div className="w-full flex-1 flex flex-col gap-4">
            <InteractiveCanvas
              product={selectedProduct}
              productColor={productColor}
              logoUrl={logoUrl}
              settings={logoSettings}
              onChangeSettings={handleUpdateLogoSettings}
              showSafeZone={showSafeZone}
              aiBackgroundUrl={aiBackgroundUrl}
              useAiBackground={useAiBackground}
            />
            
            {/* Quick interactive guidelines panel */}
            <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-4 flex items-start gap-3">
              <Info size={16} className="text-indigo-400 mt-0.5 flex-shrink-0" />
              <div className="text-[11px] text-slate-400 leading-normal">
                <span className="text-indigo-300 font-semibold font-mono">WORKSPACE TIP: </span> 
                You can drag the logo <span className="text-indigo-300">directly on the product</span> to freely repositon it. Modify scale and rotation variables using the slider nodes or key overlays on the sidebar panel.
              </div>
            </div>
          </div>
        </section>

        {/* Right Aspect: Bento Config Controllers (Column size: 5 on desktop) */}
        <section className="md:col-span-5 flex flex-col h-full" id="settings-stage-column">
          <ControlPanel
            selectedProduct={selectedProduct}
            onSelectProduct={setSelectedProduct}
            productColor={productColor}
            onChangeProductColor={setProductColor}
            logoUrl={logoUrl}
            onChangeLogoUrl={setLogoUrl}
            settings={logoSettings}
            onChangeSettings={handleUpdateLogoSettings}
            showSafeZone={showSafeZone}
            onChangeShowSafeZone={setShowSafeZone}
            aiBackgroundUrl={aiBackgroundUrl}
            onChangeAiBackgroundUrl={setAiBackgroundUrl}
            useAiBackground={useAiBackground}
            onChangeUseAiBackground={setUseAiBackground}
            onDownloadMockup={handleDownloadMockup}
          />
        </section>
      </main>

      {/* 3. Export loading dialog popup */}
      {isExporting && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 animate-fade-in select-none">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-sm w-full text-center space-y-4 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/5 animate-pulse" />
            <div className="w-16 h-16 bg-indigo-950 border border-indigo-500/30 text-indigo-400 rounded-full flex items-center justify-center mx-auto relative">
              <Layers size={24} className="animate-spin text-indigo-400" />
            </div>
            <div className="space-y-1">
              <h3 className="text-white font-bold font-mono tracking-tight text-sm">Rasterizing High-Res Vectors</h3>
              <p className="text-xs text-slate-400">Rendering composite logo layout with exact scale transformations.</p>
            </div>
            <div className="text-[10px] text-slate-500 bg-slate-950 p-2 rounded-xl border border-slate-800 font-mono">
              OUTPUT RESOLUTION: 1500 x 1500 PX
            </div>
          </div>
        </div>
      )}

      {/* 4. Help & Faq modal popup */}
      {showFaqModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 select-none animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-6 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                <BookOpen size={18} className="text-indigo-400" /> Core Studio Workflows
              </h3>
              <button
                onClick={() => setShowFaqModal(false)}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-1 rounded-xl transition-colors font-mono"
              >
                Close Window
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-300 font-sans overflow-y-auto max-h-[350px] leading-relaxed">
              <div className="space-y-1 bg-slate-950/30 border border-slate-800/80 p-3 rounded-2xl">
                <h4 className="font-semibold text-indigo-300 font-mono text-[11px] uppercase tracking-wider flex items-center gap-1">
                  <MonitorSmartphone size={12} /> 1. Responsive Vector Rendering
                </h4>
                <p className="text-slate-400">
                  We use custom lightweight SVG mathematical contours for t-shirts, mugs, and phone cases. Changing product colors applies instant, lag-free tinting while maintaining realistic lighting shadows and fabric glares overlays.
                </p>
              </div>

              <div className="space-y-1 bg-slate-950/30 border border-slate-800/80 p-3 rounded-2xl">
                <h4 className="font-semibold text-rose-300 font-mono text-[11px] uppercase tracking-wider flex items-center gap-1">
                  <Cpu size={12} /> 2. AI Logo Synthesizer (Gemini Flash)
                </h4>
                <p className="text-slate-400">
                  When you prompt the Logo Creator, our backend calls <span className="font-semibold font-mono text-white text-[10px]">gemini-3.1-flash-image-preview</span> to forge visual brand symbols. Tips: Use the <strong>Multiply</strong>, Screen, or Overlay blend modes in the editor to eliminate solid backgrounds instantly.
                </p>
              </div>

              <div className="space-y-1 bg-slate-950/30 border border-slate-800/80 p-3 rounded-2xl">
                <h4 className="font-semibold text-emerald-300 font-mono text-[11px] uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={12} /> 3. Ambient Scenes Generator (Gemini Pro)
                </h4>
                <p className="text-slate-400">
                  Under the Backdrop Studio tab, type an environment description (e.g. "empty wooden laptop desk"). Select resolutions between <strong>1K</strong>, <strong>2K</strong>, and <strong>4K</strong>. Our server requests the premium model <span className="font-semibold font-mono text-white text-[10px]">gemini-3-pro-image-preview</span> to render high quality backdrop details.
                </p>
              </div>

              <div className="space-y-1 bg-slate-950/30 border border-slate-800/80 p-3 rounded-2xl">
                <h4 className="font-semibold text-indigo-300 font-mono text-[11px] uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck size={12} /> 4. Export Calibration Engine
                </h4>
                <p className="text-slate-400">
                  Clicking the download CTA launches an offline high-resolution rendering pipeline, aligning transparent designs with precise scale percentage ratios to output uncompressed print-ready PNG files.
                </p>
              </div>
            </div>

            <div className="bg-indigo-950/40 border border-indigo-500/20 text-indigo-300 p-3.5 rounded-2xl text-[10px] leading-snug font-mono flex gap-2">
              <ShieldCheck size={16} className="text-indigo-400 flex-shrink-0 mt-0.5" />
              <span>We do not compress or cache any uploaded files. Your custom logo data resides entirely locally in your private sandboxed browser memory frame.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
