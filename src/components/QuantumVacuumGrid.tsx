import { Hypothesis } from "../types";
import { Circle, User, Compass, Server, ShieldAlert } from "lucide-react";

interface QuantumVacuumGridProps {
  hypotheses: Hypothesis[];
  selectedHypothesis: Hypothesis | null;
  onSelectHypothesis: (hyp: Hypothesis) => void;
  activeDomain: string;
}

export default function QuantumVacuumGrid({
  hypotheses,
  selectedHypothesis,
  onSelectHypothesis,
  activeDomain,
}: QuantumVacuumGridProps) {
  // Filter by active manifold and sort by energy*coherence to see highly resonant ones first
  const activeHypotheses = hypotheses.filter((h) => h.domain === activeDomain);
  
  // Plot coordinates helper
  // Map value (-15 to +15) -> percentage (5% to 95%)
  // Map coherence (0 to 1) -> percentage (5% to 95%)
  const getCoordinates = (hyp: Hypothesis) => {
    const valMin = -16;
    const valMax = 16;
    const valPct = ((hyp.value - valMin) / (valMax - valMin)) * 100;
    const cohPct = (1 - hyp.coherence) * 100; // top is higher coherence
    return {
      x: Math.max(5, Math.min(95, valPct)),
      y: Math.max(5, Math.min(95, cohPct)),
    };
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 1. SVG Cluster Plotter (Aether Wave Distribution) */}
      <div className="rounded-lg border border-white/10 glass-panel p-6 glow-box lg:col-span-5">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2">
          Aether Particle Map [{activeDomain.toUpperCase()}]
        </h3>
        <p className="font-sans text-[11px] text-zinc-500 mt-1">
          Interactive projection field. Y-Axis represents Coherence (Purity). X-Axis represents Value amplitude (-16 to +16).
        </p>

        {/* Visual Map Boundary */}
        <div className="relative mt-4 h-64 w-full rounded border border-white/5 bg-black/50 overflow-hidden">
          {/* Spatial Grid Lines */}
          <div className="absolute inset-x-0 top-1/2 border-t border-white/5" />
          <div className="absolute inset-y-0 left-1/2 border-l border-white/5" />
          
          <div className="absolute bottom-1.5 left-2 font-mono text-[9px] text-zinc-650 uppercase">Low Purity</div>
          <div className="absolute top-1.5 left-2 font-mono text-[9px] text-zinc-650 uppercase">High Purity</div>
          <div className="absolute bottom-1.5 right-2.5 font-mono text-[9px] text-zinc-650 uppercase">+15.0 Val</div>
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 font-mono text-[9px] text-zinc-600">0.00</div>

          {/* Graphic circles matching design documentation */}
          <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
            <circle cx="50%" cy="50%" r="50" fill="none" stroke="#00f2ff" strokeDasharray="3 6" />
            <circle cx="50%" cy="50%" r="100" fill="none" stroke="#bc13fe" strokeDasharray="2 4" />
          </svg>

          {/* Plotting Coordinates */}
          {activeHypotheses.map((hyp) => {
            const { x, y } = getCoordinates(hyp);
            const isSelected = selectedHypothesis?.id === hyp.id;

            return (
              <button
                key={hyp.id}
                onClick={() => onSelectHypothesis(hyp)}
                style={{ left: `${x}%`, top: `${y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full cursor-pointer transition-all duration-300 hover:scale-135 z-20 ${
                  isSelected
                    ? "h-4 w-4 bg-accent-blue shadow-[0_0_12px_#00f2ff] ring-4 ring-accent-blue/20"
                    : "h-2.5 w-2.5 bg-zinc-800 border-2 border-accent-blue/50 hover:bg-accent-violet hover:border-accent-violet"
                }`}
                title={`Hypothesis ${hyp.id}\nValue: ${hyp.value.toFixed(3)}\nCoherence: ${(hyp.coherence * 100).toFixed(1)}%`}
              />
            );
          })}
        </div>
      </div>

      {/* 2. Micro Card Grid */}
      <div className="rounded-lg border border-white/10 glass-panel p-6 glow-box lg:col-span-7">
        <div className="flex items-center justify-between">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2">
            Hypothesis Waveforms
          </h3>
          <span className="font-mono text-[11px] text-zinc-500">
            {activeHypotheses.length} Active in vacuum
          </span>
        </div>

        {/* List of Particles */}
        <div className="mt-4 max-h-64 overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-zinc-800">
          {activeHypotheses.length === 0 ? (
            <div className="flex h-40 flex-col items-center justify-center rounded border border-dashed border-white/5 bg-black/40 p-6 text-center text-zinc-600">
              <ShieldAlert size={20} className="text-zinc-700 mb-2" />
              <p className="font-mono text-xs uppercase text-zinc-500 tracking-wider">Aetheric vacuum empty.</p>
              <p className="text-[10px] mt-1 text-zinc-600">Click plus on the manifold board above to inject state waves.</p>
            </div>
          ) : (
            activeHypotheses.map((hyp) => {
              const isSelected = selectedHypothesis?.id === hyp.id;

              return (
                <div
                  key={hyp.id}
                  onClick={() => onSelectHypothesis(hyp)}
                  className={`group flex items-center justify-between rounded border p-3 cursor-pointer select-none transition-all duration-150 ${
                    isSelected
                      ? "bg-white/5 border-accent-blue/30"
                      : "bg-black/20 border-white/5 hover:bg-black/40 hover:border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Pulsing indicator */}
                    <div className="relative flex items-center justify-center">
                      <span className={`h-2.5 w-2.5 rounded-full ${
                        hyp.coherence > 0.7
                          ? "bg-accent-blue"
                          : hyp.coherence > 0.4
                          ? "bg-accent-violet"
                          : "bg-accent-gold"
                      }`} />
                      {isSelected && (
                        <span className="absolute h-4 w-4 animate-ping rounded-full border border-accent-blue/60" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-zinc-150">
                          #{hyp.id}
                        </span>
                        <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-black/60 text-zinc-400">
                          {hyp.age} ticks
                        </span>
                      </div>
                      
                      {/* Energy slider visualization */}
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[9px] font-mono text-zinc-550 uppercase">Energy</span>
                        <div className="h-1 w-16 rounded bg-black/50 overflow-hidden">
                          <div
                            style={{ width: `${hyp.energy * 100}%` }}
                            className="h-full bg-accent-blue"
                          />
                        </div>
                        <span className="text-[9px] font-mono text-zinc-400">
                          {(hyp.energy * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right hand values */}
                  <div className="flex items-center gap-6 text-right font-mono text-[11px]">
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-zinc-500">Coherence</span>
                      <span className="text-zinc-200 font-semibold">
                        {(hyp.coherence * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="min-w-16">
                      <span className="block text-[9px] uppercase tracking-wider text-zinc-500">Value Amplitude</span>
                      <span className={`font-semibold ${hyp.value >= 0 ? "text-accent-blue" : "text-accent-gold"}`}>
                        {hyp.value.toFixed(3)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
