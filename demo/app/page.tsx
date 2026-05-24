"use client";
import { useState, useEffect, useRef, useCallback } from "react";

function ri(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }

const DEMO_SCENES = [
  { id: "sunset", emoji: "🌅", label: "Sunset Beach", color: "#f97316",
    desc: "A breathtaking golden sunset over a tropical beach. The sky transitions from deep orange near the horizon to soft pink and purple hues above. Palm trees frame the left side, their silhouettes contrasting against the vibrant sky. Gentle waves lap at the sandy shore, reflecting the warm light.",
    objects: ["palm_tree: 98%", "ocean: 97%", "sand: 96%", "sunset: 99%", "clouds: 85%", "birds: 72%", "horizon: 94%"],
    text: "No text detected",
    colors: [{ name: "Deep Orange", hex: "#e85d04", pct: 32 }, { name: "Golden Yellow", hex: "#f9a825", pct: 24 }, { name: "Soft Pink", hex: "#f48fb1", pct: 18 }, { name: "Dark Teal", hex: "#004d40", pct: 14 }, { name: "Sand Beige", hex: "#d7ccc8", pct: 12 }] },
  { id: "city", emoji: "🏙️", label: "City Street", color: "#3b82f6",
    desc: "A bustling urban street at night illuminated by neon signs and streetlights. Skyscrapers tower in the background with lit windows creating a grid pattern. The wet pavement reflects colorful lights from shop signs. Several pedestrians walk along the sidewalk carrying umbrellas.",
    objects: ["building: 99%", "street: 97%", "car: 92%", "person: 88%", "neon_sign: 85%", "umbrella: 76%", "streetlight: 94%", "pavement: 96%"],
    text: "CAFE · OPEN 24H · NEON DISTRICT · TAXI",
    colors: [{ name: "Neon Blue", hex: "#2196f3", pct: 28 }, { name: "Dark Navy", hex: "#1a237e", pct: 22 }, { name: "Neon Pink", hex: "#e91e63", pct: 18 }, { name: "Warm White", hex: "#fff3e0", pct: 16 }, { name: "Asphalt Gray", hex: "#424242", pct: 16 }] },
  { id: "food", emoji: "🍕", label: "Food Plate", color: "#22c55e",
    desc: "An overhead shot of a beautifully plated Italian pasta dish. Fresh basil leaves are scattered on top of rich tomato sauce. Shaved parmesan cheese melts along the edges. The plate sits on a rustic wooden table with a linen napkin and vintage silverware beside it.",
    objects: ["pasta: 99%", "plate: 98%", "basil: 94%", "tomato_sauce: 96%", "parmesan: 88%", "fork: 85%", "napkin: 82%", "wooden_table: 90%"],
    text: "No text detected",
    colors: [{ name: "Tomato Red", hex: "#c62828", pct: 30 }, { name: "Cream White", hex: "#fafafa", pct: 22 }, { name: "Basil Green", hex: "#2e7d32", pct: 16 }, { name: "Wood Brown", hex: "#5d4037", pct: 18 }, { name: "Parmesan Gold", hex: "#fdd835", pct: 14 }] },
  { id: "nature", emoji: "🏔️", label: "Mountain Lake", color: "#06b6d4",
    desc: "A crystal-clear alpine lake surrounded by snow-capped mountains. The water perfectly mirrors the peaks and sky above. Wildflowers bloom along the shoreline in patches of purple and yellow. A small wooden dock extends into the turquoise water.",
    objects: ["mountain: 99%", "lake: 98%", "snow: 96%", "trees: 92%", "dock: 84%", "wildflowers: 78%", "clouds: 88%", "reflection: 90%"],
    text: "No text detected",
    colors: [{ name: "Turquoise", hex: "#00bcd4", pct: 30 }, { name: "Mountain Gray", hex: "#78909c", pct: 20 }, { name: "Forest Green", hex: "#1b5e20", pct: 18 }, { name: "Snow White", hex: "#eceff1", pct: 18 }, { name: "Wildflower Purple", hex: "#7b1fa2", pct: 14 }] },
  { id: "screen", emoji: "💻", label: "Code Screenshot", color: "#a855f7",
    desc: "A screenshot of a code editor showing Python source code with syntax highlighting. The dark theme displays keywords in blue, strings in green, and comments in gray. A terminal panel at the bottom shows test output with green checkmarks indicating passing tests.",
    objects: ["code_editor: 99%", "terminal: 95%", "text: 98%", "syntax_highlighting: 90%", "scrollbar: 75%", "line_numbers: 88%", "status_bar: 82%"],
    text: "def fibonacci(n: int) -> list[int]:\n    if n <= 0: return []\n    seq = [0, 1]\n    for i in range(2, n):\n        seq.append(seq[-1] + seq[-2])\n    return seq\n\n# Tests passed: 5/5 ✓",
    colors: [{ name: "Editor Dark", hex: "#1e1e1e", pct: 55 }, { name: "Code Blue", hex: "#569cd6", pct: 12 }, { name: "String Green", hex: "#6a9955", pct: 10 }, { name: "Text White", hex: "#d4d4d4", pct: 13 }, { name: "Comment Gray", hex: "#6a9955", pct: 10 }] },
];

interface AnalysisResult {
  scene: typeof DEMO_SCENES[0];
  analyzing: boolean;
  progress: string;
}

export default function ImageAnalyzer() {
  const [dragOver, setDragOver] = useState(false);
  const [selectedScene, setSelectedScene] = useState<typeof DEMO_SCENES[0] | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [history, setHistory] = useState<typeof DEMO_SCENES[0][]>([]);
  const [activeTab, setActiveTab] = useState<"description" | "objects" | "text" | "colors">("description");
  const [stats, setStats] = useState({ total: 0, size: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setStats({ total: ri(150, 300), size: ri(500, 1200) });
  }, []);

  // Draw demo image on canvas
  const drawScene = useCallback((scene: typeof DEMO_SCENES[0]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = 400, h = 300;
    canvas.width = w;
    canvas.height = h;

    // Gradient background based on scene
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, scene.colors[0].hex);
    grad.addColorStop(0.5, scene.colors[1].hex);
    grad.addColorStop(1, scene.colors[2].hex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Add noise/texture
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, Math.random() * 3, Math.random() * 3);
    }

    // Draw shapes based on scene
    ctx.globalAlpha = 0.3;
    scene.colors.forEach((c, i) => {
      ctx.fillStyle = c.hex;
      const x = ri(20, w - 80);
      const y = ri(20, h - 80);
      const s = ri(40, 120);
      if (i % 2 === 0) {
        ctx.beginPath();
        ctx.arc(x + s/2, y + s/2, s/2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, s, s * 0.6);
      }
    });
    ctx.globalAlpha = 1;

    // Scene emoji
    ctx.font = "64px serif";
    ctx.textAlign = "center";
    ctx.fillText(scene.emoji, w / 2, h / 2 + 20);
  }, []);

  const simulateUpload = (scene: typeof DEMO_SCENES[0]) => {
    setSelectedScene(scene);
    setAnalyzing(true);
    setShowResults(false);
    setProgress("Uploading image...");

    setTimeout(() => {
      drawScene(scene);
      setProgress("Analyzing scene...");
    }, 600);

    setTimeout(() => setProgress("Detecting objects..."), 1400);
    setTimeout(() => setProgress("Extracting text (OCR)..."), 2200);
    setTimeout(() => setProgress("Analyzing color palette..."), 3000);

    setTimeout(() => {
      setAnalyzing(false);
      setShowResults(true);
      setProgress("");
      setHistory((p) => [scene, ...p.filter((h) => h.id !== scene.id)].slice(0, 6));
      setStats((p) => ({ total: p.total + 1, size: p.size + ri(1, 5) }));
    }, 3800);
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 24px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg, #a855f7, #6366f1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🔍</div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Image Analyzer</h1>
            <div style={{ fontSize: 12, color: "#525252" }}>AI-powered visual intelligence</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 13, color: "#525252" }}>
          <span>📊 {stats.total} analyzed</span>
          <span>💾 {stats.size} MB</span>
        </div>
      </div>

      {/* Upload Area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); const scene = DEMO_SCENES[ri(0, DEMO_SCENES.length - 1)]; simulateUpload(scene); }}
        style={{
          border: `2px dashed ${dragOver ? "#a855f7" : "#1f1f2e"}`,
          borderRadius: 16,
          padding: "40px 24px",
          textAlign: "center",
          background: dragOver ? "#a855f708" : "#12121a",
          transition: "all 0.2s",
          marginBottom: 24,
          cursor: "pointer",
        }}
        onClick={() => { const scene = DEMO_SCENES[ri(0, DEMO_SCENES.length - 1)]; simulateUpload(scene); }}
      >
        {analyzing ? (
          <div>
            <div style={{ fontSize: 36, marginBottom: 12, animation: "spin 2s linear infinite" }}>⚙️</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#a855f7" }}>{progress}</div>
            <div style={{ marginTop: 16, height: 4, background: "#1f1f2e", borderRadius: 2, maxWidth: 300, margin: "16px auto 0" }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg, #a855f7, #6366f1)", borderRadius: 2, width: progress.includes("Uploading") ? "20%" : progress.includes("scene") ? "45%" : progress.includes("objects") ? "65%" : progress.includes("text") ? "85%" : "95%", transition: "width 0.5s" }} />
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📸</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Drop an image here or click to upload</div>
            <div style={{ fontSize: 13, color: "#525252" }}>Supports JPG, PNG, WebP — Max 10MB</div>
            <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
              {DEMO_SCENES.map((s) => (
                <button key={s.id} onClick={(e) => { e.stopPropagation(); simulateUpload(s); }}
                  style={{ padding: "6px 14px", background: "#1a1a2e", border: "1px solid #2a2a3e", borderRadius: 20, cursor: "pointer", color: "#aaa", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = s.color; e.currentTarget.style.color = s.color; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#2a2a3e"; e.currentTarget.style.color = "#aaa"; }}>
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {selectedScene && showResults && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 16, marginBottom: 24 }}>
          {/* Image Preview */}
          <div style={{ background: "#12121a", border: "1px solid #1f1f2e", borderRadius: 12, overflow: "hidden" }}>
            <canvas ref={canvasRef} style={{ width: "100%", height: "auto", display: "block" }} />
            <div style={{ padding: "12px 16px", borderTop: "1px solid #1f1f2e" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#525252" }}>
                <span>400 × 300px</span>
                <span>{ri(100, 800)} KB</span>
                <span>JPEG</span>
              </div>
            </div>
          </div>

          {/* Analysis Panel */}
          <div style={{ background: "#12121a", border: "1px solid #1f1f2e", borderRadius: 12, display: "flex", flexDirection: "column" }}>
            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "1px solid #1f1f2e" }}>
              {(["description", "objects", "text", "colors"] as const).map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{ flex: 1, padding: "10px 0", background: "transparent", border: "none", borderBottom: activeTab === tab ? "2px solid #a855f7" : "2px solid transparent", cursor: "pointer", color: activeTab === tab ? "#a855f7" : "#525252", fontSize: 12, fontWeight: 600, textTransform: "capitalize" }}>
                  {tab === "description" ? "🔍 Scene" : tab === "objects" ? "📦 Objects" : tab === "text" ? "📝 OCR" : "🎨 Colors"}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div style={{ flex: 1, padding: 16, overflow: "auto" }}>
              {activeTab === "description" && (
                <div style={{ fontSize: 14, lineHeight: 1.7, color: "#d4d4d4" }}>{selectedScene.desc}</div>
              )}
              {activeTab === "objects" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {selectedScene.objects.map((obj, i) => {
                    const [name, conf] = obj.split(": ");
                    const pct = parseInt(conf);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <span style={{ fontSize: 13, fontWeight: 500, minWidth: 100 }}>{name.replace(/_/g, " ")}</span>
                        <div style={{ flex: 1, height: 6, background: "#1f1f2e", borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: pct > 90 ? "#22c55e" : pct > 80 ? "#eab308" : "#f97316", borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, color: "#525252", minWidth: 36, textAlign: "right" }}>{conf}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              {activeTab === "text" && (
                <div>
                  {selectedScene.text === "No text detected" ? (
                    <div style={{ textAlign: "center", padding: 20, color: "#525252" }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
                      <div>No text detected in this image</div>
                    </div>
                  ) : (
                    <pre style={{ fontSize: 13, lineHeight: 1.6, color: "#d4d4d4", background: "#0a0a0f", padding: 16, borderRadius: 8, border: "1px solid #1f1f2e", whiteSpace: "pre-wrap", fontFamily: "'JetBrains Mono', monospace" }}>{selectedScene.text}</pre>
                  )}
                </div>
              )}
              {activeTab === "colors" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {selectedScene.colors.map((c, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 6, background: c.hex, border: "1px solid #333" }} />
                      <span style={{ fontSize: 13, fontWeight: 500, minWidth: 110 }}>{c.name}</span>
                      <code style={{ fontSize: 12, color: "#525252", background: "#1f1f2e", padding: "2px 6px", borderRadius: 4 }}>{c.hex}</code>
                      <div style={{ flex: 1, height: 6, background: "#1f1f2e", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${c.pct}%`, background: c.hex, borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 12, color: "#525252" }}>{c.pct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gallery */}
      {history.length > 0 && (
        <div style={{ background: "#12121a", border: "1px solid #1f1f2e", borderRadius: 12, padding: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Recent Analyses</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
            {history.map((scene, i) => (
              <div key={`${scene.id}-${i}`} onClick={() => simulateUpload(scene)}
                style={{ aspectRatio: "1", borderRadius: 10, cursor: "pointer", background: `linear-gradient(135deg, ${scene.colors[0].hex}, ${scene.colors[1].hex})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, border: "1px solid #1f1f2e", transition: "all 0.15s", position: "relative" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.05)"; e.currentTarget.style.borderColor = scene.color; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.borderColor = "#1f1f2e"; }}>
                {scene.emoji}
                <div style={{ position: "absolute", bottom: 6, left: 0, right: 0, textAlign: "center", fontSize: 10, color: "#fff", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}>{scene.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{ textAlign: "center", padding: "20px 0 8px", fontSize: 11, color: "#333" }}>
        AI Image Analyzer — Visual intelligence powered by MiMo V2.5 Pro
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
