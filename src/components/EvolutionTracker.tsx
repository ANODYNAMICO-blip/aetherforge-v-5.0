import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { Activity, Cpu, Sparkles, Plus, CheckSquare, Square, RefreshCw, Layers } from "lucide-react";
import { Hypothesis, Complex } from "../types";

export interface HypothesisHistoryEntry {
  tick: number;
  coherence: number;
  energy: number;
  value: number;
  densityMatrix: Complex[][];
}

interface EvolutionTrackerProps {
  hypotheses: Hypothesis[];
  selectedHypothesis: Hypothesis | null;
  historyMap: Record<string, HypothesisHistoryEntry[]>;
  onSelectHypothesisId: (id: string | null) => void;
  activeDomain: string;
}

// Preset vibrant neon line colors for multiple compared hypotheses
const MULTI_COLORS = [
  "#00f2ff", // Neon Cyan
  "#bc13fe", // Neon Purple
  "#f27d26", // Neon Orange
  "#ff007f", // Deep Rose
  "#adff2f", // Lime Green
  "#00ff66", // Spring Green
];

export default function EvolutionTracker({
  hypotheses,
  selectedHypothesis,
  historyMap,
  onSelectHypothesisId,
  activeDomain,
}: EvolutionTrackerProps) {
  // Navigation Tabs: single wave vs multi-wave comparative chart
  const [trackerMode, setTrackerMode] = useState<"single" | "comparative">("single");
  const [singleTab, setSingleTab] = useState<"coherence" | "matrix_diagonals">("coherence");

  // Track state for the comparative workspace
  const [comparedIds, setComparedIds] = useState<string[]>([]);
  const [metricToCompare, setMetricToCompare] = useState<"coherence" | "energy" | "value">("coherence");

  // Get hypotheses in the active domain
  const domainHypotheses = hypotheses.filter((h) => h.domain === activeDomain);

  // Initialize compared IDs with top 2 hypotheses of the current domain on mount/domain change if empty
  useEffect(() => {
    if (domainHypotheses.length > 0) {
      // Pick first 2 to make comparative mode initially alive and ready
      setComparedIds(domainHypotheses.slice(0, 2).map((h) => h.id));
    }
  }, [activeDomain, hypotheses.length]);

  // Handler for toggle checked particle
  const handleToggleCompare = (id: string) => {
    setComparedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      // Cap at 5 selected compare items for layout sanity
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  // Select a random sample of 3 hypotheses in the current domain
  const handleTriggerRandomSample = () => {
    if (domainHypotheses.length === 0) return;
    const shuffled = [...domainHypotheses].sort(() => 0.5 - Math.random());
    const sampleSize = Math.min(3, shuffled.length);
    const chosenIds = shuffled.slice(0, sampleSize).map((h) => h.id);
    setComparedIds(chosenIds);
  };

  // DERIVED DATA FOR SINGLE-WAVE VIEW
  const selectedHistory = selectedHypothesis ? historyMap[selectedHypothesis.id] || [] : [];
  
  const matrixHistoryData = selectedHistory.map((entry) => ({
    tick: entry.tick,
    re00: entry.densityMatrix[0]?.[0]?.re ?? 0,
    re11: entry.densityMatrix[1]?.[1]?.re ?? 0,
    re22: entry.densityMatrix[2]?.[2]?.re ?? 0,
    re33: entry.densityMatrix[3]?.[3]?.re ?? 0,
  }));

  // DERIVED DATA FOR COMPARATIVE VIEW: Align tick counts on common X-axis
  const allTicks = new Set<number>();
  comparedIds.forEach((id) => {
    const hist = historyMap[id] || [];
    hist.forEach((entry) => allTicks.add(entry.tick));
  });

  // If comparedIds is empty, check if we can populate it with current selected ID
  if (allTicks.size === 0 && selectedHypothesis) {
    const hist = historyMap[selectedHypothesis.id] || [];
    hist.forEach((entry) => allTicks.add(entry.tick));
  }

  const sortedTicks = Array.from(allTicks).sort((a, b) => a - b);

  // Map into Recharts data rows
  const comparisonChartData = sortedTicks.map((tick) => {
    const row: Record<string, any> = { tick };
    comparedIds.forEach((id) => {
      const hist = historyMap[id] || [];
      const match = hist.find((entry) => entry.tick === tick);
      if (match) {
        row[id] = match[metricToCompare];
      }
    });
    return row;
  });

  return (
    <div className="rounded-lg border border-white/10 glass-panel p-6 glow-box space-y-6">
      {/* Tracker Mode Selector Buttons */}
      <div className="flex flex-wrap items-center justify-between border-b border-white/5 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 border-l-2 border-accent-gold pl-2">
            <Activity className="text-accent-blue" size={16} />
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue">
              Aether Wave Evolution Tracker
            </h3>
          </div>
          <p className="font-sans text-[11px] text-zinc-500 mt-1">
            Analyze temporal curves, coherence states, and probability orbits of your quantum particles
          </p>
        </div>

        {/* MODE TABS */}
        <div className="flex rounded border border-white/10 bg-black/30 p-0.5 font-mono text-[10px] uppercase">
          <button
            onClick={() => setTrackerMode("single")}
            className={`px-3 py-1 cursor-pointer transition-all ${
              trackerMode === "single"
                ? "bg-accent-blue/10 text-accent-blue font-bold shadow-sm"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Single Particle
          </button>
          <button
            onClick={() => setTrackerMode("comparative")}
            className={`px-3 py-1 cursor-pointer transition-all ${
              trackerMode === "comparative"
                ? "bg-accent-violet/10 text-accent-violet font-bold shadow-sm"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Multi-Wave Compare
          </button>
        </div>
      </div>

      {trackerMode === "single" ? (
        /* ==================== SINGLE WAVE EXPERIMENT PLOTTER ==================== */
        <div className="space-y-6">
          {/* Select dropdown inside tracker */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 rounded p-3 border border-white/5 font-mono text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="text-accent-blue" size={13} />
              <span className="text-zinc-400">Inspecting Waveform: </span>
              {selectedHypothesis ? (
                <span className="text-accent-blue font-bold">Node #{selectedHypothesis.id}</span>
              ) : (
                <span className="text-zinc-500 italic">None selected</span>
              )}
            </div>

            <div className="flex items-center gap-2 font-mono text-xs">
              <label className="text-[10px] uppercase text-zinc-500">Track wave in [{activeDomain.toUpperCase()}]:</label>
              <select
                onChange={(e) => onSelectHypothesisId(e.target.value || null)}
                value={selectedHypothesis?.id || ""}
                className="rounded border border-white/10 bg-black/60 py-1.5 px-3 uppercase text-accent-blue font-bold outline-hidden cursor-pointer text-[11px]"
              >
                <option value="" disabled>-- CHOOSE NODE --</option>
                {domainHypotheses.map((h) => (
                  <option key={h.id} value={h.id}>
                    #{h.id} (Coh: {(h.coherence * 100).toFixed(0)}%, Val: {h.value.toFixed(1)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!selectedHypothesis ? (
            <div className="flex h-56 flex-col items-center justify-center rounded border border-dashed border-white/5 bg-black/45 p-6 text-center text-zinc-550">
              <Cpu size={28} className="text-accent-blue opacity-80 mb-2 animate-pulse" />
              <p className="font-mono text-xs uppercase text-zinc-400 font-semibold tracking-wider">No Active Particle Highlighted</p>
              <p className="text-[10px] text-zinc-500 mt-1 max-w-sm">
                Choose a wave particle inside the dropdown above, or interact directly with the quantum vacuum grid to trace orbital mechanics.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex border-b border-white/5 font-mono text-[10px] uppercase">
                <button
                  onClick={() => setSingleTab("coherence")}
                  className={`px-4 py-2 border-b-2 font-semibold tracking-wider transition-colors cursor-pointer ${
                    singleTab === "coherence"
                      ? "border-accent-blue text-accent-blue bg-white/5"
                      : "border-transparent text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Coherence, Energy & Value
                </button>
                <button
                  onClick={() => setSingleTab("matrix_diagonals")}
                  className={`px-4 py-2 border-b-2 font-semibold tracking-wider transition-colors cursor-pointer ${
                    singleTab === "matrix_diagonals"
                      ? "border-accent-violet text-accent-violet bg-white/5"
                      : "border-transparent text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  Eigenstate Probabilities (ρ_ii)
                </button>
              </div>

              {selectedHistory.length < 2 ? (
                <div className="flex h-44 flex-col items-center justify-center rounded border border-white/5 bg-black/20 p-6 text-center text-zinc-600 font-mono text-[11px]">
                  <Activity className="animate-spin text-zinc-500 mb-2" size={16} />
                  <span className="uppercase">Collecting quantum orbital path...</span>
                  <span className="text-[9px] text-zinc-600 mt-1">Wait for clicks or trigger simulation ticks to record over-time metrics</span>
                </div>
              ) : (
                <div className="h-44 w-full rounded border border-white/5 bg-black/40 p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    {singleTab === "coherence" ? (
                      <LineChart data={selectedHistory}>
                        <XAxis dataKey="tick" stroke="#444" fontSize={9} className="font-mono" />
                        <YAxis stroke="#444" domain={[-16, 16]} fontSize={9} className="font-mono" />
                        <CartesianGrid strokeDasharray="2 2" stroke="#1c1c24" opacity={0.25} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#050507", borderColor: "rgba(255,255,255,0.1)", borderRadius: "4px" }}
                          labelStyle={{ color: "#888", fontFamily: "monospace", fontSize: "10px" }}
                          itemStyle={{ fontFamily: "monospace", fontSize: "10px" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="coherence"
                          name="Coherence"
                          stroke="#00f2ff"
                          strokeWidth={1.8}
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="energy"
                          name="Energy Left"
                          stroke="#bc13fe"
                          strokeWidth={1.2}
                          strokeDasharray="4 2"
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="value"
                          name="Value Amp"
                          stroke="#f27d26"
                          strokeWidth={1.2}
                          dot={false}
                        />
                      </LineChart>
                    ) : (
                      <AreaChart data={matrixHistoryData}>
                        <XAxis dataKey="tick" stroke="#444" fontSize={9} className="font-mono" />
                        <YAxis stroke="#444" domain={[0, 1.05]} fontSize={9} className="font-mono" />
                        <CartesianGrid strokeDasharray="2 2" stroke="#1c1c24" opacity={0.25} />
                        <Tooltip
                          contentStyle={{ backgroundColor: "#050507", borderColor: "rgba(255,255,255,0.1)", borderRadius: "4px" }}
                          labelStyle={{ color: "#888", fontFamily: "monospace", fontSize: "10px" }}
                          itemStyle={{ fontFamily: "monospace", fontSize: "10px" }}
                        />
                        <defs>
                          <linearGradient id="area0" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#00f2ff" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="area1" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#bc13fe" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="area2" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f27d26" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#f27d26" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="area3" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ffffff" stopOpacity={0.15}/>
                            <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <Area type="monotone" dataKey="re00" stackId="1" name="Eigenstate 1 (ρ₀₀)" stroke="#00f2ff" fill="url(#area0)" strokeWidth={1} />
                        <Area type="monotone" dataKey="re11" stackId="1" name="Eigenstate 2 (ρ₁₁)" stroke="#bc13fe" fill="url(#area1)" strokeWidth={1} />
                        <Area type="monotone" dataKey="re22" stackId="1" name="Eigenstate 3 (ρ₂₂)" stroke="#f27d26" fill="url(#area2)" strokeWidth={1} />
                        <Area type="monotone" dataKey="re33" stackId="1" name="Eigenstate 4 (ρ₃₃)" stroke="#ffffff" fill="url(#area3)" strokeWidth={1} />
                      </AreaChart>
                    )}
                  </ResponsiveContainer>
                </div>
              )}

              {/* 2D Complex Phase Vector Orbit */}
              <div className="border-t border-white/5 pt-5">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2 mb-4">
                  Off-Diagonal Phase Vector Orbit [Complex Plane]
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Complex Plane Visual Map */}
                  <div className="md:col-span-6 flex justify-center">
                    <div className="relative h-44 w-44 rounded-full border border-white/5 bg-black/60 overflow-hidden shadow-[inset_0_0_15px_rgba(0,242,255,0.05)]">
                      {/* Complex Axis Lines */}
                      <div className="absolute inset-x-0 top-1/2 border-t border-white/10" />
                      <div className="absolute inset-y-0 left-1/2 border-l border-white/10" />
                      
                      {/* Real / Imaginary Markers */}
                      <div className="absolute top-1 left-1/2 -translate-x-1/2 font-mono text-[8px] text-zinc-650 uppercase tracking-widest">+i Im</div>
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[8px] text-zinc-650 uppercase tracking-widest">-i Im</div>
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 font-mono text-[8px] text-zinc-650 uppercase tracking-widest">+Re</div>
                      <div className="absolute left-1 top-1/2 -translate-y-1/2 font-mono text-[8px] text-zinc-650 uppercase tracking-widest">-Re</div>

                      {/* Concentric Circle Guides */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
                        <circle cx="50%" cy="50%" r="35" fill="none" stroke="#fff" strokeDasharray="2 3" />
                        <circle cx="50%" cy="50%" r="70" fill="none" stroke="#fff" strokeDasharray="1 4" />
                      </svg>

                      {/* Vector Lines & Points */}
                      {[
                        { label: "ρ(1,2)", val: selectedHypothesis.densityMatrix?.[0]?.[1] || { re: 0, im: 0 }, color: "stroke-accent-blue bg-accent-blue" },
                        { label: "ρ(2,3)", val: selectedHypothesis.densityMatrix?.[1]?.[2] || { re: 0, im: 0 }, color: "stroke-accent-violet bg-accent-violet" },
                        { label: "ρ(3,4)", val: selectedHypothesis.densityMatrix?.[2]?.[3] || { re: 0, im: 0 }, color: "stroke-accent-gold bg-accent-gold" },
                        { label: "ρ(1,4)", val: selectedHypothesis.densityMatrix?.[0]?.[3] || { re: 0, im: 0 }, color: "stroke-white/40 bg-zinc-300" },
                      ].map((od, i) => {
                        const cx = 88 + (od.val.re / 0.5) * 75;
                        const cy = 88 - (od.val.im / 0.5) * 75; // minus imaginary because SVG coordinates go down

                        return (
                          <div key={i} className="absolute inset-0 pointer-events-none">
                            {/* SVG Vector Line */}
                            <svg className="absolute inset-0 w-full h-full">
                              <line
                                x1="88"
                                y1="88"
                                x2={cx}
                                y2={cy}
                                strokeWidth="1"
                                className={`${od.color.split(" ")[0]} opacity-40`}
                                strokeDasharray="2 2"
                              />
                            </svg>

                            {/* Vector Node Marker */}
                            <div
                              style={{
                                left: `${(cx / 176) * 100}%`,
                                top: `${(cy / 176) * 100}%`,
                                boxShadow: `0 0 8px ${od.color.includes("accent-blue") ? "#00f2ff" : od.color.includes("accent-violet") ? "#bc13fe" : od.color.includes("accent-gold") ? "#f27d26" : "#fff"}`
                              }}
                              className={`absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full cursor-help hover:scale-135 pointer-events-auto transition-all ${od.color.split(" ")[1]}`}
                              title={`${od.label} Coupling Phase:\nRe: ${od.val.re.toFixed(4)}\nIm: ${od.val.im.toFixed(4)}`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Coupling details readout */}
                  <div className="md:col-span-6 font-mono text-[10px] space-y-3">
                    <span className="block text-zinc-500 uppercase tracking-widest text-[9px]">Aether Coupling Metrics</span>
                    <div className="grid grid-cols-2 gap-2 bg-black/30 rounded border border-white/5 p-3">
                      {[
                        { label: "ρ(1,2)", val: selectedHypothesis.densityMatrix?.[0]?.[1] || { re: 0, im: 0 }, color: "bg-accent-blue" },
                        { label: "ρ(2,3)", val: selectedHypothesis.densityMatrix?.[1]?.[2] || { re: 0, im: 0 }, color: "bg-accent-violet" },
                        { label: "ρ(3,4)", val: selectedHypothesis.densityMatrix?.[2]?.[3] || { re: 0, im: 0 }, color: "bg-accent-gold" },
                        { label: "ρ(1,4)", val: selectedHypothesis.densityMatrix?.[0]?.[3] || { re: 0, im: 0 }, color: "bg-zinc-400" },
                      ].map((od, i) => (
                        <div key={i} className="space-y-0.5">
                          <span className="flex items-center gap-1.5 text-zinc-400 font-bold">
                            <span className={`h-1.5 w-1.5 rounded-full ${od.color}`} />
                            {od.label}
                          </span>
                          <div className="text-zinc-300 text-[9px]">
                            {od.val.re.toFixed(3)} {od.val.im >= 0 ? "+" : "-"} {Math.abs(od.val.im).toFixed(3)}i
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[9px] text-zinc-550 lowercase italic">
                      *Vectors depict off-diagonal complex couplings driving phase alignment in the quantum grid.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ==================== COMPARATIVE MULTI-WAVE PATH PLOTTER ==================== */
        <div className="space-y-6">
          {/* Controls: Choose metrics to compare, and select a random sample */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 rounded p-4 border border-white/5 font-mono text-xs">
            <div className="flex items-center gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[9px] text-zinc-500 uppercase">Compare Metric</span>
                <div className="flex rounded border border-white/10 bg-black/40 p-0.5 text-[10px]">
                  {(["coherence", "energy", "value"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMetricToCompare(m)}
                      className={`px-2.5 py-1 uppercase font-bold cursor-pointer transition-all ${
                        metricToCompare === m
                          ? "bg-accent-gold/15 text-accent-gold border border-accent-gold/20"
                          : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleTriggerRandomSample}
              id="comparative-random-sample-btn"
              className="flex items-center gap-1.5 border border-accent-violet bg-accent-violet/15 hover:bg-accent-violet/30 font-bold text-accent-violet px-3 py-1.5 rounded cursor-pointer transition-colors text-[11px]"
              title="Track a random sampling of 3 active wave particles"
            >
              <RefreshCw size={12} className="animate-spin-slow" />
              🎲 Track Random Sample (3)
            </button>
          </div>

          {/* Select checkboxes of active domain waves to plot */}
          <div className="space-y-3">
            <label className="block font-mono text-[9px] uppercase tracking-wider text-zinc-500">
              Select/Deselect Waves to Overlay (Max 5):
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 font-mono text-[10px]">
              {domainHypotheses.map((h, idx) => {
                const isChecked = comparedIds.includes(h.id);
                // Assign a color based on its tracked index position or fallback color
                const colorIndex = comparedIds.indexOf(h.id);
                const colorHex = colorIndex >= 0 ? MULTI_COLORS[colorIndex % MULTI_COLORS.length] : "transparent";

                return (
                  <button
                    key={h.id}
                    onClick={() => handleToggleCompare(h.id)}
                    className={`flex items-center gap-2 border rounded p-2 text-left cursor-pointer transition-colors uppercase ${
                      isChecked
                        ? "border-zinc-500 bg-white/5 text-zinc-200"
                        : "border-white/5 bg-black/20 text-zinc-500 hover:border-white/10 hover:text-zinc-400"
                    }`}
                    style={{
                      borderLeft: isChecked ? `3px solid ${colorHex}` : undefined,
                    }}
                  >
                    {isChecked ? (
                      <CheckSquare size={13} className="text-zinc-350" />
                    ) : (
                      <Square size={13} className="text-zinc-650" />
                    )}
                    <div className="truncate">
                      <span className="font-bold">#{h.id}</span>
                      <span className="text-[8px] text-zinc-500 block">
                        val: {h.value.toFixed(1)} • coh: {(h.coherence * 100).toFixed(0)}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparison Line Chart */}
          <div className="space-y-4 border-t border-white/5 pt-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase text-zinc-400 font-bold">
                Temporal Trajectory Comparison Chart [Value, Coherence or Energy over ticks]
              </span>
              <div className="flex gap-4 font-mono text-[9px] text-zinc-500 h-4 items-center">
                {comparedIds.map((id, index) => (
                  <div key={id} className="flex items-center gap-1">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: MULTI_COLORS[index % MULTI_COLORS.length] }}
                    />
                    <span>Node #{id}</span>
                  </div>
                ))}
              </div>
            </div>

            {sortedTicks.length < 2 ? (
              <div className="flex h-56 flex-col items-center justify-center rounded border border-white/5 bg-black/25 p-6 text-center text-zinc-600 font-mono text-[11px]">
                <Layers className="text-zinc-600 mb-2 animate-bounce" size={18} />
                <span className="uppercase font-bold text-zinc-400">Telemetry Sampling Buffer Empty</span>
                <span className="text-[9px] text-zinc-500 mt-1 max-w-sm">
                  Choose some particles above, then trigger continuous simulation ticks to trace how they diverge over historical steps.
                </span>
              </div>
            ) : (
              <div className="h-56 w-full rounded border border-white/5 bg-black/40 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisonChartData}>
                    <XAxis dataKey="tick" stroke="#444" fontSize={9} className="font-mono" />
                    <YAxis
                      stroke="#444"
                      fontSize={9}
                      className="font-mono"
                      domain={metricToCompare === "value" ? [-16, 16] : [0, 1.0]}
                    />
                    <CartesianGrid strokeDasharray="2 2" stroke="#1c1c24" opacity={0.2} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#050507", borderColor: "rgba(255,255,255,0.1)", borderRadius: "4px" }}
                      labelStyle={{ color: "#888", fontFamily: "monospace", fontSize: "10px" }}
                      itemStyle={{ fontFamily: "monospace", fontSize: "10px" }}
                    />
                    {comparedIds.map((id, index) => (
                      <Line
                        key={id}
                        type="monotone"
                        dataKey={id}
                        name={`Node #${id}`}
                        stroke={MULTI_COLORS[index % MULTI_COLORS.length]}
                        strokeWidth={1.8}
                        connectNulls={true}
                        dot={{ r: 1 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
