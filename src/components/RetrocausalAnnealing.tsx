import { useState } from "react";
import { Zap, RefreshCcw, ShieldAlert, CheckCircle2, Waves, ArrowRightLeft } from "lucide-react";
import { Hypothesis } from "../types";

interface RetrocausalAnnealingProps {
  hypotheses: Hypothesis[];
  onTriggerAnnealing: (targetValue: number, domain: string, depth: number) => Promise<void>;
  activeDomain: string;
}

export default function RetrocausalAnnealing({
  hypotheses,
  onTriggerAnnealing,
  activeDomain,
}: RetrocausalAnnealingProps) {
  const [targetValue, setTargetValue] = useState<number>(10.0);
  const [depth, setDepth] = useState<number>(20);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);

  // Stats
  const domainHypValues = hypotheses
    .filter((h) => h.domain === activeDomain)
    .map((h) => h.value);
  const currentAverage = domainHypValues.length
    ? domainHypValues.reduce((a, b) => a + b, 0) / domainHypValues.length
    : 0;

  const handleExecute = async () => {
    if (domainHypValues.length === 0) return;
    setIsAnimating(true);
    setCompleted(false);
    setCurrentStep(0);

    // Run stepped simulation to make it look incredibly interactive and sci-fi
    const stepDuration = 100; // milliseconds
    for (let step = 1; step <= depth; step++) {
      await new Promise((resolve) => setTimeout(resolve, stepDuration));
      setCurrentStep(step);
    }

    // Now invoke the actual mutation trigger on the app state
    await onTriggerAnnealing(targetValue, activeDomain, depth);
    setIsAnimating(false);
    setCompleted(true);
  };

  return (
    <div className="rounded-lg border border-white/10 glass-panel p-6 glow-box">
      <div className="flex items-center gap-2">
        <Waves className="text-accent-blue" size={16} />
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2">
          Retrocausal Reality Sculpting [RCP Protocol]
        </h3>
      </div>
      <p className="font-sans text-[11px] text-zinc-550 mt-1">
        Rewrite the present state vacuum of active waveforms by broadcasting a retrocausal signal pulling from the future intent target.
      </p>

      {/* Numerical state alignment */}
      <div className="mt-4 grid grid-cols-1 gap-4 rounded border border-white/5 bg-black/40 p-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Present state */}
        <div className="font-mono text-xs">
          <span className="block text-[9px] uppercase tracking-wider text-zinc-500">
            Vacuum Point Center
          </span>
          <span className="text-sm font-semibold text-zinc-300">
            {currentAverage.toFixed(5)} value
          </span>
        </div>

        {/* Future attractor */}
        <div className="font-mono text-xs">
          <span className="block text-[9px] uppercase tracking-wider text-zinc-500">
            Temporal Attractor (Target)
          </span>
          <span className="text-sm font-semibold text-accent-blue glow-text">
            {targetValue.toFixed(5)} value
          </span>
        </div>

        {/* Coherence level */}
        <div className="font-mono text-xs">
          <span className="block text-[9px] uppercase tracking-wider text-zinc-500">
            Aether Convergence Delta
          </span>
          <span className="text-sm font-semibold text-accent-gold">
            {Math.abs(currentAverage - targetValue).toFixed(5)}
          </span>
        </div>
      </div>

      {/* Control sliders and actions */}
      <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end">
        {/* Attractor level entry */}
        <div className="flex-1 font-mono text-xs">
          <label className="block text-[10px] text-zinc-550 uppercase leading-none mb-2">
            Broadcasting Target Value:
          </label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="-15"
              max="15"
              step="0.1"
              value={targetValue}
              disabled={isAnimating}
              onChange={(e) => {
                setTargetValue(parseFloat(e.target.value));
                setCompleted(false);
              }}
              className="accent-accent-blue flex-1 h-1 bg-zinc-800 rounded-lg cursor-pointer"
            />
            <input
              type="number"
              min="-15"
              max="15"
              step="0.1"
              value={targetValue}
              disabled={isAnimating}
              onChange={(e) => {
                setTargetValue(parseFloat(e.target.value) || 0);
                setCompleted(false);
              }}
              className="w-20 rounded border border-white/5 bg-black/60 p-1 text-center font-bold text-accent-blue focus:outline-hidden text-xs"
            />
          </div>
        </div>

        {/* Annealing depth slider */}
        <div className="w-full lg:w-48 font-mono text-xs">
          <label className="block text-[10px] text-zinc-550 uppercase leading-none mb-2">
            Annealing Depth (Iter):
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="5"
              max="50"
              step="1"
              value={depth}
              disabled={isAnimating}
              onChange={(e) => {
                setDepth(parseInt(e.target.value));
                setCompleted(false);
              }}
              className="accent-accent-gold flex-1 h-1 bg-zinc-805 rounded-lg cursor-pointer"
            />
            <span className="w-8 font-bold text-center text-accent-gold">{depth}</span>
          </div>
        </div>

        {/* Trigger button */}
        <div>
          <button
            onClick={handleExecute}
            disabled={isAnimating || domainHypValues.length === 0}
            id="reality-rewrite-btn"
            className="w-full flex items-center justify-center gap-2 rounded bg-accent-blue/15 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/25 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
          >
            <ArrowRightLeft size={13} className={isAnimating ? "animate-spin" : ""} />
            {isAnimating ? "Broadcasting..." : "Broadcast Attractor"}
          </button>
        </div>
      </div>

      {/* stepped feedback panel */}
      {(isAnimating || completed) && (
        <div className="mt-5 rounded border border-white/5 bg-black/60 p-4">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-zinc-400">
              {isAnimating ? "Transmitting quantum gravity metrics..." : "Temporal Attractor Anchored successfully!"}
            </span>
            <span className="text-accent-blue font-bold">
              {currentStep} / {depth} Steps
            </span>
          </div>

          {/* Stepped Progress Bar */}
          <div className="mt-2 h-2 w-full rounded bg-zinc-950 overflow-hidden border border-white/5">
            <div
              style={{ width: `${(currentStep / depth) * 100}%` }}
              className="h-full bg-linear-to-r from-accent-blue via-accent-violet to-accent-gold animate-pulse"
            />
          </div>

          <div className="mt-3 flex items-start gap-2.5 font-mono text-[10px]">
            {isAnimating ? (
              <>
                <Zap size={12} className="text-accent-gold animate-pulse shrink-0 mt-0.5" />
                <span className="text-zinc-500">
                  Resonating active waves. Beta thermal decay index:{" "}
                  {Math.exp((-currentStep / depth) * 4.0).toFixed(4)}. Compressing uncertainty manifolds...
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 size={12} className="text-accent-blue shrink-0 mt-0.5" />
                <span className="text-accent-blue/80">
                  Reality converged to average value of {currentAverage.toFixed(5)}. Over {depth} micro-tunnels, quantum coherence trace is preserved. View updated indices in inspector cards.
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
