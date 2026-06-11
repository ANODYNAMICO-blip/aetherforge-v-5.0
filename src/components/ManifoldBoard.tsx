import { Sparkles, Activity, TrendingUp, Compass, Plus } from "lucide-react";
import { Hypothesis } from "../types";

interface ManifoldProps {
  hypotheses: Hypothesis[];
  onSpawnHypothesis: (domain: string) => void;
  activeDomain: string;
  onSelectDomain: (domain: string) => void;
}

export default function ManifoldBoard({
  hypotheses,
  onSpawnHypothesis,
  activeDomain,
  onSelectDomain,
}: ManifoldProps) {
  const domains = [
    {
      key: "life",
      label: "Biological / Organic (Life)",
      icon: Compass,
      color: "text-accent-blue",
      glowColor: "rgba(0, 242, 255, 0.4)",
      borderGlow: "shadow-[0_0_12px_rgba(0,242,255,0.15)]",
      barColor: "bg-accent-blue"
    },
    {
      key: "market",
      label: "Economic / Entropy (Market)",
      icon: TrendingUp,
      color: "text-accent-gold",
      glowColor: "rgba(242, 125, 38, 0.4)",
      borderGlow: "shadow-[0_0_12px_rgba(242,125,38,0.15)]",
      barColor: "bg-accent-gold"
    },
    {
      key: "creative",
      label: "Aesthetic / Novelty (Creative)",
      icon: Sparkles,
      color: "text-accent-violet",
      glowColor: "rgba(188, 19, 254, 0.4)",
      borderGlow: "shadow-[0_0_12px_rgba(188,19,254,0.15)]",
      barColor: "bg-accent-violet"
    },
    {
      key: "identity",
      label: "Self / Singular Vector (Identity)",
      icon: Activity,
      color: "text-zinc-100",
      glowColor: "rgba(255, 255, 255, 0.3)",
      borderGlow: "shadow-[0_0_12px_rgba(255,255,255,0.1)]",
      barColor: "bg-zinc-400"
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {domains.map((dom) => {
        const domHypotheses = hypotheses.filter((h) => h.domain === dom.key);
        const count = domHypotheses.length;
        const avgCoherence = count
          ? domHypotheses.reduce((acc, h) => acc + h.coherence, 0) / count
          : 0;
        const meanValue = count
          ? domHypotheses.reduce((acc, h) => acc + h.value, 0) / count
          : 0;

        const isSelected = activeDomain === dom.key;
        const Icon = dom.icon;

        return (
          <div
            key={dom.key}
            onClick={() => onSelectDomain(dom.key)}
            className={`cursor-pointer rounded-lg border p-5 transition-all duration-200 select-none glass-panel relative ${
              isSelected
                ? `border-white/20 bg-white/5 ${dom.borderGlow}`
                : "border-white/5 bg-black/30 hover:bg-black/50 hover:border-white/10"
            }`}
          >
            {/* Top Indicator Accent Left Border */}
            <div
              className="absolute left-0 top-4 bottom-4 w-0.5 rounded-r"
              style={{
                backgroundColor: isSelected ? dom.glowColor.split(',')[0].replace('rgba', 'rgb') + ')' : "transparent",
                boxShadow: isSelected ? `0 0 8px ${dom.glowColor}` : "none",
              }}
            />

            <div className="flex items-start justify-between pl-1">
              <div className="flex items-center gap-2">
                <div className={`rounded p-1.5 ${isSelected ? "bg-white/5" : "bg-white/5"}`}>
                  <Icon size={16} className={dom.color} />
                </div>
                <h3 className="font-mono text-xs font-bold tracking-wider text-zinc-100 uppercase">
                  {dom.key}_MANIFOLD
                </h3>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSpawnHypothesis(dom.key);
                }}
                className="flex items-center justify-center p-1 rounded-full text-zinc-400 hover:text-accent-blue hover:bg-white/5 transition-colors"
                title={`Spawn a hypothesis inside the ${dom.key} manifold`}
              >
                <Plus size={15} />
              </button>
            </div>

            <p className="mt-2 pl-1 text-[10px] text-zinc-500 font-sans italic">
              {dom.label}
            </p>

            {/* Manifold coherence progress bar styling derived from the design document */}
            <div className="mt-4 pl-1 space-y-1">
              <div className="flex justify-between text-[9px] font-mono text-zinc-500">
                <span>COHERENCE</span>
                <span className="text-zinc-300 font-bold">{(avgCoherence * 100).toFixed(1)}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div
                  className={`h-full ${dom.barColor} transition-all duration-300`}
                  style={{ width: `${avgCoherence * 100}%` }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/5 pl-1 pt-4 font-mono text-[11px]">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-zinc-500">Density</span>
                <span className="text-zinc-200 font-semibold">{count}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-zinc-500">Avg Value</span>
                <span className={`font-semibold ${meanValue >= 0 ? "text-accent-blue" : "text-accent-gold"}`}>
                  {meanValue.toFixed(2)}
                </span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-zinc-500">Resonance</span>
                <span className="text-zinc-400 font-semibold">
                  {(avgCoherence * (count > 0 ? 1 : 0)).toFixed(3)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
