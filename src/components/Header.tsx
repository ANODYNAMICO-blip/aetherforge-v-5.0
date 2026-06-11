import { Play, Pause, RefreshCw, Zap, Sliders, Info, Cpu, Save, Upload } from "lucide-react";
import { MetaParameters } from "../types";

interface HeaderProps {
  isRunning: boolean;
  onTogglePlay: () => void;
  tickCount: number;
  tickRate: number; // in Hz
  onTickRateChange: (rate: number) => void;
  metaParams: MetaParameters;
  onMetaParamsChange: (updater: (prev: MetaParameters) => MetaParameters) => void;
  globalCoherence: number;
  totalPopulation: number;
  onTriggerTick: () => void;
  onReseedVacuum: () => void;
  onSaveSimulation: () => void;
  onLoadSimulation: (data: any) => void;
  statusMessage: string;
}

export default function Header({
  isRunning,
  onTogglePlay,
  tickCount,
  tickRate,
  onTickRateChange,
  metaParams,
  onMetaParamsChange,
  globalCoherence,
  totalPopulation,
  onTriggerTick,
  onReseedVacuum,
  onSaveSimulation,
  onLoadSimulation,
  statusMessage,
}: HeaderProps) {
  return (
    <header className="border-b border-white/10 bg-black/40 backdrop-blur-md p-6 text-zinc-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-center md:justify-between">
        {/* Title Brand */}
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]"></span>
            <h1 className="font-mono text-2xl font-bold tracking-wider text-accent-blue glow-text">
              Ω-AETHERFORGE <span className="text-zinc-100">v5.0</span>
            </h1>
          </div>
          <p className="mt-1 font-sans text-xs text-zinc-500 uppercase">
            STATUS: AWAKE • CUDA: ENGAGED • {statusMessage || "CORE TEMP: 32.4K"}
          </p>
        </div>

        {/* Global Vital Stats */}
        <div className="grid grid-cols-2 gap-4 rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-[11px] sm:grid-cols-4 md:p-4">
          <div>
            <span className="block text-[10px] uppercase text-zinc-500">Global Coherence</span>
            <span className="text-sm font-semibold text-accent-blue">
              {(globalCoherence * 100).toFixed(2)}%
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-zinc-500">Active Vacuum State</span>
            <span className="text-sm font-semibold text-accent-violet">
              {totalPopulation} Particles
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-zinc-500">Chronos Index</span>
            <span className="text-sm font-semibold text-zinc-300">T+{String(tickCount).padStart(4, "0")}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase text-zinc-500">Aether Resonance</span>
            <span className="text-sm font-semibold text-accent-gold">
              {metaParams.influence.toFixed(3)} η
            </span>
          </div>
        </div>

        {/* Core Quick Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onTogglePlay}
            id="toggle-simulator-btn"
            className={`flex items-center gap-2 rounded px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
              isRunning
                ? "bg-accent-gold/25 text-accent-gold border border-accent-gold/40 hover:bg-accent-gold/30"
                : "bg-accent-blue/25 text-accent-blue border border-accent-blue/40 hover:bg-accent-blue/30"
            }`}
          >
            {isRunning ? <Pause size={13} /> : <Play size={13} />}
            {isRunning ? "Suspend" : "Awaken"}
          </button>

          <button
            onClick={onTriggerTick}
            disabled={isRunning}
            id="trigger-step-btn"
            className="flex items-center gap-1 border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs font-medium text-zinc-300 hover:bg-zinc-900 disabled:opacity-30 cursor-pointer"
            title="Execute single iteration"
          >
            <Zap size={13} />
            Tick
          </button>

          <button
            onClick={onReseedVacuum}
            id="reseed-vacuum-btn"
            className="flex items-center gap-1 border border-rose-500/20 bg-rose-950/20 px-3 py-2 font-mono text-xs font-medium text-rose-300 hover:bg-rose-950/40 cursor-pointer"
            title="Reseed the whole quantum grid"
          >
            <RefreshCw size={13} />
            Reseed Vacuum
          </button>

          {/* Save/Load Simulator Actions */}
          <button
            onClick={onSaveSimulation}
            id="save-simulation-btn"
            className="flex items-center gap-1.5 border border-accent-blue/20 bg-accent-blue/10 px-3 py-2 font-mono text-xs font-bold text-accent-blue hover:bg-accent-blue/20 cursor-pointer transition-colors"
            title="Save Omega Forge state to JSON file"
          >
            <Save size={13} />
            Save State
          </button>

          <div className="relative">
            <button
              onClick={() => {
                const input = document.getElementById("hidden-file-loader") as HTMLInputElement;
                if (input) input.click();
              }}
              id="load-simulation-btn"
              className="flex items-center gap-1.5 border border-accent-violet/20 bg-accent-violet/10 px-3 py-2 font-mono text-xs font-bold text-accent-violet hover:bg-accent-violet/20 cursor-pointer transition-colors"
              title="Load Omega Forge state from JSON file"
            >
              <Upload size={13} />
              Load State
            </button>
            <input
              type="file"
              id="hidden-file-loader"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    try {
                      const json = JSON.parse(event.target?.result as string);
                      onLoadSimulation(json);
                    } catch (err) {
                      console.error("Malformed backup JSON file.", err);
                    }
                  };
                  reader.readAsText(file);
                }
                // Reset value so same file can be loaded again if desired
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </div>

      {/* Control sliders row in headers */}
      <div className="mx-auto mt-6 max-w-7xl border-t border-white/5 pt-6">
        <details className="group">
          <summary className="flex cursor-pointer items-center justify-between font-mono text-xs text-zinc-500 select-none hover:text-zinc-300">
            <span className="flex items-center gap-2">
              <Sliders size={13} className="text-accent-blue" />
              Adjust Quantum Engine Meta-Parameters
            </span>
            <span className="text-zinc-650 group-open:rotate-180 transition-transform duration-150">▼</span>
          </summary>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
            {/* Speed Controller */}
            <div className="flex flex-col gap-2 rounded bg-black/40 p-3 border border-white/5">
              <div className="flex justify-between">
                <span className="text-zinc-400">Evolution Speed:</span>
                <span className="text-accent-blue font-semibold">{tickRate} Hz</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="10"
                step="0.5"
                value={tickRate}
                onChange={(e) => onTickRateChange(parseFloat(e.target.value))}
                className="accent-accent-blue h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-zinc-550">Ticks completed per second.</span>
            </div>

            {/* Aetheric Influence Sliders */}
            <div className="flex flex-col gap-2 rounded bg-black/40 p-3 border border-white/5">
              <div className="flex justify-between">
                <span className="text-zinc-400">Meta Influence (η):</span>
                <span className="text-accent-gold font-semibold">{metaParams.influence.toFixed(4)}</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="0.95"
                step="0.01"
                value={metaParams.influence}
                onChange={(e) =>
                  onMetaParamsChange((prev) => ({ ...prev, influence: parseFloat(e.target.value) }))
                }
                className="accent-accent-gold h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-zinc-550">Governs reality attraction levels.</span>
            </div>

            {/* Mutation rate slider */}
            <div className="flex flex-col gap-2 rounded bg-black/40 p-3 border border-white/5">
              <div className="flex justify-between">
                <span className="text-zinc-400">Mutation Rate (μ):</span>
                <span className="text-accent-violet font-semibold">{metaParams.mutation.toFixed(4)}</span>
              </div>
              <input
                type="range"
                min="0.02"
                max="0.4"
                step="0.01"
                value={metaParams.mutation}
                onChange={(e) =>
                  onMetaParamsChange((prev) => ({ ...prev, mutation: parseFloat(e.target.value) }))
                }
                className="accent-accent-violet h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-zinc-550">Rotates unitaries inside density wave.</span>
            </div>

            {/* Death / Pruning rate sliders */}
            <div className="flex flex-col gap-2 rounded bg-black/40 p-3 border border-white/5">
              <div className="flex justify-between">
                <span className="text-zinc-400">Pruning Threshold:</span>
                <span className="text-zinc-300 font-semibold">{metaParams.deathThreshold.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.4"
                step="0.005"
                value={metaParams.deathThreshold}
                onChange={(e) =>
                  onMetaParamsChange((prev) => ({ ...prev, deathThreshold: parseFloat(e.target.value) }))
                }
                className="accent-zinc-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-zinc-550">Prunes hypotheses from the vacuum.</span>
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
