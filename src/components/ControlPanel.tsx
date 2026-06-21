import React, { useState, useRef } from "react";
import { MockupProduct, LogoSettings, PRODUCTS, ProductType } from "../types";
import { PRESET_LOGOS } from "./PresetLogos";
import { 
  Upload, Sparkles, Sliders, Palette, RefreshCw, 
  Download, Image as ImageIcon, Check, Info, Settings,
  RotateCcw, SlidersHorizontal, Layers, CheckSquare, 
  HelpCircle, Zap, Shield, FileOutput
} from "lucide-react";

interface ControlPanelProps {
  selectedProduct: MockupProduct;
  onSelectProduct: (product: MockupProduct) => void;
  productColor: string;
  onChangeProductColor: (color: string) => void;
  logoUrl: string | null;
  onChangeLogoUrl: (url: string | null) => void;
  settings: LogoSettings;
  onChangeSettings: (settings: Partial<LogoSettings>) => void;
  showSafeZone: boolean;
  onChangeShowSafeZone: (show: boolean) => void;
  aiBackgroundUrl: string | null;
  onChangeAiBackgroundUrl: (url: string | null) => void;
  useAiBackground: boolean;
  onChangeUseAiBackground: (use: boolean) => void;
  onDownloadMockup: () => void;
}

export default function ControlPanel({
  selectedProduct,
  onSelectProduct,
  productColor,
  onChangeProductColor,
  logoUrl,
  onChangeLogoUrl,
  settings,
  onChangeSettings,
  showSafeZone,
  onChangeShowSafeZone,
  aiBackgroundUrl,
  onChangeAiBackgroundUrl,
  useAiBackground,
  onChangeUseAiBackground,
  onDownloadMockup,
}: ControlPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<"product" | "logo" | "backdrop">("product");

  // Logo Generation Form States
  const [logoPrompt, setLogoPrompt] = useState("");
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);
  const [logoGeneratingError, setLogoGeneratingError] = useState<string | null>(null);

  // Logo Editing Form States (Feature 1: Using gemini-3.1-flash-image-preview)
  const [logoEditPrompt, setLogoEditPrompt] = useState("");
  const [isEditingLogo, setIsEditingLogo] = useState(false);
  const [logoEditingError, setLogoEditingError] = useState<string | null>(null);

  // Backdrop Generation Form States (Feature 2: Using gemini-3-pro-image-preview)
  const [backdropPrompt, setBackdropPrompt] = useState("");
  const [isGeneratingBackdrop, setIsGeneratingBackdrop] = useState(false);
  const [backdropGeneratingError, setBackdropGeneratingError] = useState<string | null>(null);
  
  // Resolution choices for the backdrop (Feature 2 Requirement)
  const [backdropResolution, setBackdropResolution] = useState<"1K" | "2K" | "4K">("1K");

  // File drag & drop active state
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // File input handler
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      loadLogoFile(file);
    }
  };

  const loadLogoFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onChangeLogoUrl(event.target.result as string);
        // Reset transformation defaults on new image to make sure it looks centered
        onChangeSettings({ x: 0, y: 0, scale: 1.0, rotation: 0, opacity: 1, blendMode: "normal" });
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(true);
  };

  const handleDragLeave = () => {
    setIsDraggingFile(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      loadLogoFile(file);
    }
  };

  // 1. Call API to Generate Logo using gemini-3.1-flash-image-preview
  const handleGenerateLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoPrompt.trim()) return;

    setIsGeneratingLogo(true);
    setLogoGeneratingError(null);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${logoPrompt}, isolated clean logo graphics design, minimalist emblem style, vector flat design, high-contrast grid, solid solid white background`,
          model: "gemini-3.1-flash-image-preview",
          size: "512px",
          aspectRatio: "1:1"
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Image generation failed.");
      }

      onChangeLogoUrl(data.imageUrl);
      onChangeSettings({ x: 0, y: 0, scale: 1.0, rotation: 0, opacity: 1, blendMode: "multiply" }); // default to multiply to blend the white background!
      setLogoPrompt("");
    } catch (err: any) {
      setLogoGeneratingError(err.message || "Could not generate logo. Please check your Gemini credentials.");
    } finally {
      setIsGeneratingLogo(false);
    }
  };

  // 1b. Call API to Edit Logo using gemini-3.1-flash-image-preview
  const handleEditLogo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoEditPrompt.trim() || !logoUrl) return;

    setIsEditingLogo(true);
    setLogoEditingError(null);

    try {
      const response = await fetch("/api/edit-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: logoUrl,
          mimeType: "image/png",
          prompt: `${logoEditPrompt}, modify this logo design, keep it as a clean logo emblem, isolated white background`,
          model: "gemini-3.1-flash-image-preview",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Image editing failed.");
      }

      onChangeLogoUrl(data.imageUrl);
      setLogoEditPrompt("");
    } catch (err: any) {
      setLogoEditingError(err.message || "Failed to edit image.");
    } finally {
      setIsEditingLogo(false);
    }
  };

  // 2. Call API to Generate High Quality Backdrop using gemini-3-pro-image-preview (with 1K, 2K, 4K sizing options)
  const handleGenerateBackdrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!backdropPrompt.trim()) return;

    setIsGeneratingBackdrop(true);
    setBackdropGeneratingError(null);

    try {
      // Modify prompt based on selected product to make the image fit beautifully
      const formattedPrompt = `${backdropPrompt}, photorealistic, high resolution commercial advertising photograph, empty space in center for a product. Depth of field look, elegant soft lighting.`;

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: formattedPrompt,
          model: "gemini-3-pro-image-preview",
          size: backdropResolution, // "1K", "2K", "4K"
          aspectRatio: "1:1"
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Backdrop generation failed.");
      }

      onChangeAiBackgroundUrl(data.imageUrl);
      onChangeUseAiBackground(true);
    } catch (err: any) {
      setBackdropGeneratingError(err.message || "Could not generate background. Verify your API secrets.");
    } finally {
      setIsGeneratingBackdrop(false);
    }
  };

  return (
    <div className="w-full flex flex-col bg-slate-950 border border-slate-800/80 rounded-3xl overflow-hidden shadow-2xl h-full font-sans">
      {/* Tab Navigators (Bento Panel Header) */}
      <div className="grid grid-cols-3 bg-slate-900/60 p-1.5 border-b border-slate-800/80 text-xs font-medium font-mono select-none">
        <button
          onClick={() => setActiveTab("product")}
          className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "product"
              ? "bg-slate-800 text-white shadow-md border-t border-slate-700/50"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/35"
          }`}
        >
          <Palette size={14} className="text-indigo-400" />
          Product Sizing
        </button>
        <button
          onClick={() => setActiveTab("logo")}
          className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "logo"
              ? "bg-slate-800 text-white shadow-md border-t border-slate-700/50"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/35"
          }`}
        >
          <Sparkles size={14} className="text-rose-400" />
          Logo Studio
        </button>
        <button
          onClick={() => setActiveTab("backdrop")}
          className={`py-2.5 px-3 rounded-2xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "backdrop"
              ? "bg-slate-800 text-white shadow-md border-t border-slate-700/50"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/35"
          }`}
        >
          <ImageIcon size={14} className="text-emerald-400" />
          AI Backdrops
        </button>
      </div>

      {/* Main scrollable body area of bento forms */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ==================== TAB 1: PRODUCT & COLOR DEFINITIONS ==================== */}
        {activeTab === "product" && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Callout */}
            <div>
              <h2 className="text-base font-semibold text-white tracking-wide flex items-center gap-2">
                <Palette size={18} className="text-indigo-400" /> Choose Blank Product
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Select your blank surface canvassing canvas to customize colors.
              </p>
            </div>

            {/* Product selection grid list */}
            <div className="grid grid-cols-2 gap-3">
              {PRODUCTS.map((prod) => {
                const isSelected = selectedProduct.id === prod.id;
                return (
                  <button
                    key={prod.id}
                    onClick={() => {
                      onSelectProduct(prod);
                      // Apply default color when switching product
                      onChangeProductColor(prod.defaultColor);
                    }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-[100px] transition-all relative overflow-hidden group ${
                      isSelected
                        ? "bg-indigo-950/40 border-indigo-500/80 shadow-md shadow-indigo-500/10"
                        : "bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80"
                    }`}
                  >
                    <div className="flex justify-between items-start w-full">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-bold">
                        {prod.category}
                      </span>
                      {isSelected && (
                        <span className="bg-indigo-500 text-slate-950 p-0.5 rounded-full">
                          <Check size={8} strokeWidth={4} />
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-white leading-tight group-hover:text-indigo-300 transition-colors">
                        {prod.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[130px]">
                        {prod.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Product Color Chooser */}
            <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 space-y-3">
              <label className="text-xs font-mono tracking-wide text-slate-300 font-semibold flex items-center justify-between">
                <span>Dynamic Fabric Color</span>
                <span className="text-[10px] font-normal text-slate-500 uppercase">{productColor}</span>
              </label>

              {/* Color Circles selection palette */}
              <div className="flex flex-wrap gap-2">
                {selectedProduct.colors.map((color) => {
                  const isActive = productColor.toLowerCase() === color.hex.toLowerCase();
                  return (
                    <button
                      key={color.hex}
                      title={color.name}
                      onClick={() => onChangeProductColor(color.hex)}
                      style={{ backgroundColor: color.hex }}
                      className={`w-8 h-8 rounded-full border-2 transition-transform duration-300 flex items-center justify-center ${
                        isActive
                          ? "border-indigo-400 scale-110 shadow-lg"
                          : "border-slate-800 hover:scale-105"
                      }`}
                    >
                      {isActive && (
                        <Check 
                          size={12} 
                          className={color.hex === "#ffffff" ? "text-slate-900" : "text-white"} 
                          strokeWidth={3}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Slider / Hex custom text input block */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/40">
                <span className="text-[10px] font-mono text-slate-400">Custom Hex:</span>
                <input
                  type="text"
                  value={productColor}
                  onChange={(e) => onChangeProductColor(e.target.value)}
                  placeholder="#ffffff"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-mono text-white focus:outline-none focus:border-indigo-500 text-center font-mono"
                />
              </div>
            </div>

            {/* Placement guides toggles */}
            <div className="flex items-center justify-between bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4">
              <div>
                <h4 className="text-xs font-semibold text-slate-200">Safe zone overlay</h4>
                <p className="text-[10px] text-slate-500">Enable print boundary safe lines.</p>
              </div>
              <button
                onClick={() => onChangeShowSafeZone(!showSafeZone)}
                className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${
                  showSafeZone ? "bg-emerald-500" : "bg-slate-700"
                }`}
              >
                <span className={`w-4.5 h-4.5 rounded-full bg-white transition-transform shadow duration-300 ${
                  showSafeZone ? "translate-x-6" : "translate-x-1"
                }`} />
              </button>
            </div>
          </div>
        )}


        {/* ==================== TAB 2: LOGO SELECTION, GENERATION & EDITING ==================== */}
        {activeTab === "logo" && (
          <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
              <h2 className="text-base font-semibold text-white tracking-wide flex items-center gap-2">
                <Sparkles size={18} className="text-rose-400" /> Logo Customizer Center
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Upload your brand mark, choose presets, or generate with Gemini AI.
              </p>
            </div>

            {/* A. Preset Vectors Grid (For fast testing) */}
            <div className="space-y-2">
              <label className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-400 block">
                Sample Brand Designs
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_LOGOS.map((preset) => {
                  const isActive = logoUrl === preset.svgDataUrl;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => onChangeLogoUrl(preset.svgDataUrl)}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 bg-slate-900/30 transition-all ${
                        isActive
                          ? "border-rose-500 bg-rose-500/5 shadow-md shadow-rose-500/5"
                          : "border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                      }`}
                    >
                      <img
                        src={preset.svgDataUrl}
                        alt={preset.name}
                        className="w-10 h-10 object-contain rounded"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[8px] font-mono font-medium text-slate-400 truncate w-full text-center">
                        {preset.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* B. Drag and Drop Image Uploader (Meets Uploader Guidelines) */}
            <div className="space-y-2">
              <label className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-400 block">
                Upload custom logo
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all duration-300 ${
                  isDraggingFile
                    ? "border-indigo-400 bg-indigo-500/10 shadow"
                    : "border-slate-800 hover:border-slate-700 bg-slate-900/10 hover:bg-slate-900/30"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFileChange}
                  className="hidden"
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform duration-300">
                    <Upload size={16} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-200 font-medium">
                      Drag logo file here
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Or click to browse from device (PNG, SVG, JPG)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* C. Gemini Instant AI Logo Generator using gemini-3.1-flash-image-preview */}
            <form onSubmit={handleGenerateLogo} className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold tracking-wide text-rose-400 flex items-center gap-1">
                  <Sparkles size={12} /> Gemini Logo Creator
                </span>
                <span className="text-[9px] font-mono text-slate-500 uppercase">gemini-3.1-flash-image-preview</span>
              </div>

              <div className="space-y-2">
                <textarea
                  value={logoPrompt}
                  onChange={(e) => setLogoPrompt(e.target.value)}
                  placeholder="Describe logo: 'A celestial golden moon with minimalist continuous geometric stars, cyber crest vibe'..."
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500 placeholder-slate-600 resize-none font-sans leading-relaxed"
                />
                <p className="text-[9px] text-slate-500 leading-tight">
                  <span className="text-rose-400 font-bold">*Tip:</span> White backgrounds can be blended flawlessly using Multiply blend mode.
                </p>
              </div>

              {logoGeneratingError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 rounded-xl text-[10px] sm:text-xs">
                  {logoGeneratingError}
                </div>
              )}

              <button
                type="submit"
                disabled={isGeneratingLogo || !logoPrompt.trim()}
                className="w-full bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5 shadow"
              >
                {isGeneratingLogo ? (
                  <>
                    <RefreshCw size={14} className="animate-spin text-slate-950" />
                    Generating design...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} className="text-slate-950" />
                    Forge AI Logo
                  </>
                )}
              </button>
            </form>

            {/* D. Logo Mutation Engine (Feature 1: AI Edit Image call) */}
            {logoUrl && (
              <form onSubmit={handleEditLogo} className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold tracking-wide text-amber-400 flex items-center gap-1">
                    <Layers size={12} /> Refine Active Logo
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Edit Image Mode</span>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={logoEditPrompt}
                    onChange={(e) => setLogoEditPrompt(e.target.value)}
                    placeholder="E.g., 'Make it neon green', 'Add circles borders'..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500 placeholder-slate-600 font-sans"
                  />
                  <p className="text-[9px] text-slate-500 leading-tight">
                    Uses AI to modify the shapes, colors, or details of your currently selected logo!
                  </p>
                </div>

                {logoEditingError && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 rounded-xl text-[10px] sm:text-xs">
                    {logoEditingError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isEditingLogo || !logoEditPrompt.trim()}
                  className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5"
                >
                  {isEditingLogo ? (
                    <>
                      <RefreshCw size={14} className="animate-spin text-slate-950" />
                      Refining shape...
                    </>
                  ) : (
                    <>
                      <Settings size={14} className="text-slate-950" />
                      Apply AI Modification
                    </>
                  )}
                </button>
              </form>
            )}

            {/* E. Position & Scale Sliders */}
            {logoUrl && (
              <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 space-y-4">
                <span className="text-xs font-mono font-bold tracking-wide text-slate-300 block border-b border-slate-800/60 pb-1">
                  Logo Calibration Controls
                </span>

                <div className="grid grid-cols-2 gap-4">
                  {/* Flip Selectors */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono text-slate-400">Flip Horizontally</span>
                    <button
                      onClick={() => onChangeSettings({ flipH: !settings.flipH })}
                      className={`py-1 px-3 rounded-lg text-[10px] font-mono border ${
                        settings.flipH 
                          ? "bg-indigo-950/40 border-indigo-500 text-indigo-300" 
                          : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                    >
                      FLIP X {settings.flipH ? "[ON]" : "[OFF]"}
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono text-slate-400">Flip Vertically</span>
                    <button
                      onClick={() => onChangeSettings({ flipV: !settings.flipV })}
                      className={`py-1 px-3 rounded-lg text-[10px] font-mono border ${
                        settings.flipV 
                          ? "bg-indigo-950/40 border-indigo-500 text-indigo-300" 
                          : "bg-slate-950 border-slate-800 text-slate-400"
                      }`}
                    >
                      FLIP Y {settings.flipV ? "[ON]" : "[OFF]"}
                    </button>
                  </div>
                </div>

                {/* Blend modes */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-slate-400">Blend Mode Overlay</span>
                    <span className="text-[9px] font-mono text-indigo-400 font-semibold uppercase">{settings.blendMode}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px]">
                    {(["normal", "multiply", "screen", "overlay"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => onChangeSettings({ blendMode: mode })}
                        className={`py-1 rounded-lg border capitalize ${
                          settings.blendMode === mode
                            ? "bg-indigo-950/40 border-indigo-500 text-indigo-300 font-bold"
                            : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>Resize / Scale Logo</span>
                    <span>{Math.round(settings.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="2.5"
                    step="0.05"
                    value={settings.scale}
                    onChange={(e) => onChangeSettings({ scale: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500 cursor-ew-resize bg-slate-950"
                  />
                </div>

                {/* Rotation Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>Rotation Axis</span>
                    <span>{Math.round(settings.rotation)}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="1"
                    value={settings.rotation}
                    onChange={(e) => onChangeSettings({ rotation: parseInt(e.target.value) })}
                    className="w-full accent-indigo-500 cursor-ew-resize bg-slate-950"
                  />
                </div>

                {/* Opacity Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>Translucent opacity</span>
                    <span>{Math.round(settings.opacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={settings.opacity}
                    onChange={(e) => onChangeSettings({ opacity: parseFloat(e.target.value) })}
                    className="w-full accent-indigo-500 cursor-ew-resize bg-slate-950"
                  />
                </div>

                {/* Manual coordinate modifiers */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-center">
                    <span className="text-slate-500 block">Relative X Offset</span>
                    <span className="text-white font-bold">{Math.round(settings.x)}%</span>
                  </div>
                  <div className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-center">
                    <span className="text-slate-500 block">Relative Y Offset</span>
                    <span className="text-white font-bold">{Math.round(settings.y)}%</span>
                  </div>
                </div>

                {/* Reset button */}
                <button
                  onClick={() => onChangeSettings({ x: 0, y: 0, scale: 1.0, rotation: 0, opacity: 1, blendMode: "normal", flipH: false, flipV: false })}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-center gap-1 hover:border-slate-700 transition-colors"
                >
                  <RotateCcw size={10} /> Reset Coordinates
                </button>
              </div>
            )}
          </div>
        )}


        {/* ==================== TAB 3: HIGH-QUALITY AI BACKDROPS ==================== */}
        {activeTab === "backdrop" && (
          <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div>
              <h2 className="text-base font-semibold text-white tracking-wide flex items-center gap-2">
                <ImageIcon size={18} className="text-emerald-400" /> AI Mockup Backdrop Studios
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Render photorealistic studio scenery behind your product models using high-quality parameters.
              </p>
            </div>

            {/* Backdrop State Controller Toggle */}
            {aiBackgroundUrl && (
              <div className="border border-slate-800 bg-slate-900/30 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-200">Activate Backdrop</h4>
                  <p className="text-[10px] text-slate-500">Toggle rendering your active AI background.</p>
                </div>
                <button
                  onClick={() => onChangeUseAiBackground(!useAiBackground)}
                  className={`w-11 h-6 rounded-full transition-colors relative flex items-center ${
                    useAiBackground ? "bg-emerald-500" : "bg-slate-700"
                  }`}
                >
                  <span className={`w-4.5 h-4.5 rounded-full bg-white transition-transform shadow duration-300 ${
                    useAiBackground ? "translate-x-6" : "translate-x-1"
                  }`} />
                </button>
              </div>
            )}

            {/* Resolution Selector (Feature 2 Requirement: Sizing 1K, 2K, 4K) */}
            <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 space-y-3">
              <label className="text-xs font-mono font-bold tracking-wide text-slate-300 flex items-center gap-1.5">
                <Settings size={14} className="text-indigo-400" />
                Backdrop Resolution Size
              </label>
              
              <div className="grid grid-cols-3 gap-2">
                {(["1K", "2K", "4K"] as const).map((res) => {
                  const isActive = backdropResolution === res;
                  const label = res === "1K" ? "1024x1024" : res === "2K" ? "2048x2048" : "4096x4096";
                  return (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setBackdropResolution(res)}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center transition-all ${
                        isActive
                          ? "bg-emerald-950/40 border-emerald-500 text-emerald-300 shadow"
                          : "bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      <span className="text-xs font-mono font-bold">{res}</span>
                      <span className="text-[8px] font-mono text-slate-400 mt-0.5">{label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-500 leading-tight leading-normal">
                Resolution target mapped directly to high quality <span className="text-emerald-400 font-bold">gemini-3-pro-image-preview</span> specifications.
              </p>
            </div>

            {/* Prompt Generator form */}
            <form onSubmit={handleGenerateBackdrop} className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold tracking-wide text-emerald-400 flex items-center gap-1">
                  <Sparkles size={12} /> Ambient Studio Creator
                </span>
                <span className="text-[9px] font-mono text-slate-500 uppercase">gemini-3-pro-image-preview</span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400">Environment Scenery Prompt</label>
                <textarea
                  value={backdropPrompt}
                  onChange={(e) => setBackdropPrompt(e.target.value)}
                  placeholder="E.g., 'An empty minimalist wooden table inside a bright sunny concrete studio with beautiful casting shadows of palm fronds'..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 placeholder-slate-600 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Suggestions shortcuts */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-500 block">Quick Scenery Presets:</span>
                <div className="flex flex-wrap gap-1">
                  {[
                    "Marble slab, high-end studio bokeh",
                    "Rustic coffee shop wood countertop",
                    "Vaporwave retro terminal cyber neon",
                    "Minimalist flatlay, twigs and concrete"
                  ].map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => setBackdropPrompt(phrase)}
                      className="text-[9px] bg-slate-950 hover:bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-800/80 truncate max-w-full"
                    >
                      {phrase}
                    </button>
                  ))}
                </div>
              </div>

              {backdropGeneratingError && (
                <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 rounded-xl text-[10px] sm:text-xs">
                  {backdropGeneratingError}
                </div>
              )}

              <button
                type="submit"
                disabled={isGeneratingBackdrop || !backdropPrompt.trim()}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-1.5 shadow"
              >
                {isGeneratingBackdrop ? (
                  <>
                    <RefreshCw size={14} className="animate-spin text-slate-950" />
                    Synthesizing Backdrop ({backdropResolution})...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} className="text-slate-950" />
                    Render Scene Backdrop
                  </>
                )}
              </button>
            </form>

            {/* Clear backdrop button */}
            {aiBackgroundUrl && (
              <button
                onClick={() => {
                  onChangeAiBackgroundUrl(null);
                  onChangeUseAiBackground(false);
                }}
                className="w-full bg-slate-950 border border-slate-800 hover:border-rose-500/50 hover:text-rose-400 py-2.5 rounded-xl text-xs text-slate-500 font-mono transition-all"
              >
                Clear AI Backdrop & Restore Grid
              </button>
            )}
          </div>
        )}

      </div>

      {/* Big Download Call-To-Action Footer */}
      <div className="p-6 border-t border-slate-800/80 bg-slate-900/40 select-none">
        <button
          onClick={onDownloadMockup}
          className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3.5 rounded-2xl text-xs font-mono transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/15"
        >
          <Download size={15} />Export High-Res Mockup PNG
        </button>
        <div className="flex items-center justify-center gap-1.5 mt-2 text-[9px] font-mono text-slate-500">
          <Shield size={10} className="text-indigo-400/50" /> Double-buffering canvas composite exporter
        </div>
      </div>
    </div>
  );
}
