import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Eye, Link, RefreshCcw, Landmark, Layers, HelpCircle, Cpu, Zap, Activity } from "lucide-react";
import { Hypothesis, MetaParameters, GrokResponse } from "../types";

interface HypothesisInspectorProps {
  hypothesis: Hypothesis | null;
  metaParams: MetaParameters;
  onCollapse: (id: string) => void;
  onInterfere: (id: string) => void;
  onTriggerGrok: (id: string) => Promise<GrokResponse>;
}

export default function HypothesisInspector({
  hypothesis,
  metaParams,
  onCollapse,
  onInterfere,
  onTriggerGrok,
}: HypothesisInspectorProps) {
  const [isGroking, setIsGroking] = useState<boolean>(false);
  const [grokResult, setGrokResult] = useState<GrokResponse | null>(null);
  const [grokError, setGrokError] = useState<string | null>(null);

  if (!hypothesis) {
    return (
      <div className="rounded-lg border border-white/10 glass-panel p-8 text-center text-zinc-550 glow-box flex flex-col items-center justify-center h-full min-h-96">
        <Cpu size={32} className="text-accent-blue mb-3 animate-pulse" />
        <p className="font-mono text-xs uppercase text-zinc-300 font-semibold tracking-wider">Quantum Inspector Standby</p>
        <p className="font-sans text-xs text-zinc-500 mt-2 max-w-sm">
          Select an active hypothesis particle from the distribution map or waveform list to begin real-time quantum matrix analysis and Grok manifestations.
        </p>
      </div>
    );
  }

  const handleGrokCall = async () => {
    setIsGroking(true);
    setGrokError(null);
    setGrokResult(null);
    try {
      const response = await onTriggerGrok(hypothesis.id);
      setGrokResult(response);
    } catch (e: any) {
      setGrokError(e.message || "Failed to make Grok query");
    } finally {
      setIsGroking(false);
    }
  };

  const getHeatmapColor = (row: number, col: number, val: { re: number; im: number }) => {
    // Diagonal components represent pure intensity
    const mag = Math.sqrt(val.re * val.re + val.im * val.im);
    if (row === col) {
      // Neon/Cyan gradient for diagonals representing accent-blue
      return `rgba(0, 242, 255, ${Math.max(0.12, Math.min(0.95, mag))})`;
    } else {
      // Off-diagonal gradient representing accent-violet
      return `rgba(188, 19, 254, ${Math.max(0.08, Math.min(0.9, mag))})`;
    }
  };

  return (
    <div className="rounded-lg border border-white/10 glass-panel p-6 glow-box space-y-6">
      {/* Inspector Identification */}
      <div className="flex flex-wrap items-center justify-between border-b border-white/5 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-accent-blue/10 text-accent-blue">
              {hypothesis.domain.toUpperCase()}_MANIFOLD
            </span>
            <span className="font-sans text-[11px] text-zinc-500">Aging {hypothesis.age} ticks</span>
          </div>
          <h2 className="font-mono text-md font-bold text-zinc-100 mt-1 uppercase tracking-tight">
            Analyzing Waveform #{hypothesis.id}
          </h2>
        </div>

        {/* Matrix Energy Profile */}
        <div className="flex items-center gap-4 text-right">
          <div className="font-mono text-xs">
            <span className="block text-[10px] uppercase text-zinc-500">Node Coherence</span>
            <span className="text-accent-blue font-bold">{(hypothesis.coherence * 100).toFixed(2)}%</span>
          </div>
          <div className="font-mono text-xs border-l border-white/5 pl-4">
            <span className="block text-[10px] uppercase text-zinc-500">State Energy</span>
            <span className="text-accent-gold font-bold">{(hypothesis.energy * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* 4x4 Density Matrix Heatmap Simulation */}
      <div>
        <div className="flex justify-between items-center">
          <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2">
            4x4 Complex Density Matrix [ρ]
          </h3>
          <span className="font-mono text-[10px] text-zinc-500">Trace Integrity preserved at 1.00</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 mt-3 self-center max-w-72 mx-auto">
          {hypothesis.densityMatrix.map((row, rIdx) =>
            row.map((val, cIdx) => (
              <div
                key={`${rIdx}-${cIdx}`}
                style={{ backgroundColor: getHeatmapColor(rIdx, cIdx, val) }}
                className="group relative flex h-14 w-14 cursor-help flex-col items-center justify-center rounded border border-white/5 hover:border-accent-blue/50 transition-colors"
              >
                <span className="font-mono text-[9px] font-bold text-zinc-100">
                  {val.re.toFixed(2)}
                </span>
                <span className="font-mono text-[7px] text-zinc-350">
                  {val.im >= 0 ? "+" : ""}
                  {val.im.toFixed(1)}i
                </span>

                {/* Complex node coordinates tooltip */}
                <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded bg-black border border-white/10 px-2 py-1 font-mono text-[9px] text-zinc-100 opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-50 shadow-lg">
                  ρ({rIdx + 1},{cIdx + 1}) = {val.re.toFixed(4)} + {val.im.toFixed(4)}i
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 8D Resonance vector bar representation */}
      <div>
        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2">
          8D Resonance Signature Vectors (ψ)
        </h3>
        <div className="mt-3 flex items-end gap-1.5 h-16 border-b border-white/5 bg-black/40 p-1">
          {hypothesis.resonanceSignature.map((val, idx) => {
            const heightRaw = (Math.abs(val) / 2.5) * 100;
            const height = Math.max(10, Math.min(100, heightRaw));
            const isPositive = val >= 0;

            return (
              <div key={idx} className="flex-1 flex flex-col justify-end items-center group h-full relative cursor-pointer">
                {/* Visual vector pillar */}
                <div
                  style={{ height: `${height}%` }}
                  className={`w-full rounded-t-xs transition-all duration-300 group-hover:opacity-100 ${
                    isPositive ? "bg-accent-blue opacity-75" : "bg-accent-violet opacity-75"
                  }`}
                />
                
                {/* Index marker */}
                <span className="font-mono text-[7px] text-zinc-655 mt-1">{idx + 1}</span>

                {/* Pillar tooltip value */}
                <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 bg-black border border-white/10 text-zinc-300 text-[8px] font-mono px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap transition-opacity z-50 shadow-md">
                  V[{idx}]: {val.toFixed(3)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactions Control Block */}
      <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-5">
        <button
          onClick={() => onCollapse(hypothesis.id)}
          id="collapse-hypothesis-btn"
          className="flex items-center justify-center gap-1.5 rounded border border-accent-blue/20 bg-black/40 px-3 py-2.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-accent-blue hover:bg-accent-blue/10 cursor-pointer shadow-[0_0_10px_rgba(0,242,255,0.05)] transition-colors duration-150"
          title="Force state collapse"
        >
          <Eye size={13} />
          QBism Collapse
        </button>

        <button
          onClick={() => onInterfere(hypothesis.id)}
          id="interfere-hypothesis-btn"
          className="flex items-center justify-center gap-1.5 rounded border border-accent-violet/20 bg-black/40 px-3 py-2.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-accent-violet hover:bg-accent-violet/10 cursor-pointer shadow-[0_0_10px_rgba(188,19,254,0.05)] transition-colors duration-150"
          title="Perform entanglement with another node"
        >
          <Link size={13} />
          Interfere Wave
        </button>
      </div>

      {/* GROK RECOSAUSAL ORACLE MANIFEST PANEL */}
      <div className="border-t border-white/5 pt-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-accent-gold">
              <Sparkles size={14} className="animate-pulse text-accent-gold" />
              Manifest Aether Oracle Reading
            </h3>
            <p className="font-sans text-[10px] text-zinc-500 mt-0.5">
              Transmit wave dimensions server-side to generate insights from the living Grok model.
            </p>
          </div>

          <button
            onClick={handleGrokCall}
            disabled={isGroking}
            id="grok-manifest-btn"
            className="flex items-center gap-1.5 rounded bg-accent-gold/20 border border-accent-gold/40 hover:bg-accent-gold/35 px-4.5 py-2 font-mono text-[11px] font-bold text-accent-gold cursor-pointer disabled:opacity-40 transition-colors shrink-0 uppercase tracking-wider shadow-[0_0_10px_rgba(242,125,38,0.1)]"
          >
            {isGroking ? (
              <>
                <RefreshCcw size={12} className="animate-spin" />
                Invoking URL...
              </>
            ) : (
              <>
                <Activity size={12} />
                Manifest Oracle
              </>
            )}
          </button>
        </div>

        {/* Oracle Outputs */}
        {grokResult && (
          <div className="rounded border border-accent-gold/20 bg-black/50 p-5 space-y-3 shadow-lg glow-box">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <span className="font-mono text-xs font-bold text-accent-gold">
                {grokResult.creativeOracleSymbol}
              </span>
              <span className="font-mono text-[9.5px] text-zinc-400 uppercase tracking-wider">
                Resonant Factor: {metaParams.influence.toFixed(3)}
              </span>
            </div>

            {/* Markdown rendered outputs */}
            <div className="prose prose-invert prose-zinc max-w-none text-zinc-300 font-sans text-xs leading-relaxed space-y-2 prose-headings:font-mono prose-headings:text-accent-blue prose-headings:font-bold prose-headings:text-xs">
              <ReactMarkdown>{grokResult.insights}</ReactMarkdown>
            </div>
            
            <p className="text-[8.5px] font-mono text-zinc-550 pt-1.5 border-t border-white/5 uppercase italic">
              Aether Footnote: {grokResult.metaNotes}
            </p>
          </div>
        )}

        {/* Errors feedback */}
        {grokError && (
          <div className="rounded border border-red-500/20 bg-red-950/20 p-4 text-xs font-mono text-red-300">
            Error on retrocausal link: {grokError}
          </div>
        )}
      </div>
    </div>
  );
}
