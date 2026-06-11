import { useState, useEffect, useCallback, useRef } from "react";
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
import { Sparkles, BarChart2, Cpu, HelpCircle, RefreshCcw, Landmark, Layers } from "lucide-react";
import Header from "./components/Header";
import ManifoldBoard from "./components/ManifoldBoard";
import QuantumVacuumGrid from "./components/QuantumVacuumGrid";
import RetrocausalAnnealing from "./components/RetrocausalAnnealing";
import HypothesisInspector from "./components/HypothesisInspector";
import EvolutionTracker, { HypothesisHistoryEntry } from "./components/EvolutionTracker";
import { spawnHypothesis, applyVariationalStep } from "./utils/quantumMath";
import { Hypothesis, MetaParameters, LedgerEntry, GrokResponse } from "./types";

export default function App() {
  // --- STATE ---
  const [hypotheses, setHypotheses] = useState<Hypothesis[]>([]);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [tickCount, setTickCount] = useState<number>(0);
  const [tickRate, setTickRate] = useState<number>(2.0); // Hz
  const [activeDomain, setActiveDomain] = useState<string>("market");
  const [selectedHypothesisId, setSelectedHypothesisId] = useState<string | null>(null);

  const [metaParams, setMetaParams] = useState<MetaParameters>({
    influence: 0.65,
    mutation: 0.18,
    deathThreshold: 0.15,
    birthRate: 0.015,
  });

  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [historyMap, setHistoryMap] = useState<Record<string, HypothesisHistoryEntry[]>>({});
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Keep ref to tick rate for timer cleanup
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Track selected id via ref for sync-safe checks inside callback
  const selectedIdRef = useRef<string | null>(null);
  useEffect(() => {
    selectedIdRef.current = selectedHypothesisId;
  }, [selectedHypothesisId]);

  // Derive historical trace of the currently selected hypothesis
  const selectedHistory = selectedHypothesisId ? historyMap[selectedHypothesisId] || [] : [];

  // Get active selected hypothesis object representation
  const selectedHypothesis =
    hypotheses.find((h) => h.id === selectedHypothesisId) || null;

  // --- INITIAL SEEDING ---
  const seedVacuum = useCallback(() => {
    const fresh: Hypothesis[] = [];
    const domains = ["life", "market", "creative", "identity"];
    // Spawn 12 hypotheses per manifold
    domains.forEach((dom) => {
      for (let i = 0; i < 12; i++) {
        fresh.push(spawnHypothesis(dom));
      }
    });

    setHypotheses(fresh);
    setTickCount(0);
    setSelectedHypothesisId(null);

    // Initialize history map with T=0 data
    const initialMap: Record<string, HypothesisHistoryEntry[]> = {};
    fresh.forEach((h) => {
      initialMap[h.id] = [
        {
          tick: 0,
          coherence: h.coherence,
          energy: h.energy,
          value: h.value,
          densityMatrix: JSON.parse(JSON.stringify(h.densityMatrix)),
        },
      ];
    });
    setHistoryMap(initialMap);

    // Initial Ledger Entry
    const meanCoh = fresh.reduce((acc, h) => acc + h.coherence, 0) / fresh.length;
    setLedger([
      {
        tick: 0,
        meanCoherence: meanCoh,
        population: fresh.length,
        influence: metaParams.influence,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  }, [metaParams.influence]);

  // Keep hypotheses ref synced for loop safety in initial selection hook
  const hypothesesRef = useRef<Hypothesis[]>([]);
  useEffect(() => {
    hypothesesRef.current = hypotheses;
  }, [hypotheses]);

  // Seed on initial load once
  useEffect(() => {
    seedVacuum();
  }, []);

  // --- RECURSIVE TICK ALGORITHM ---
  const executeTick = useCallback(() => {
    setHypotheses((prevHypotheses) => {
      if (prevHypotheses.length === 0) return [];

      // Phase 1: Variational quantum updates + decay
      let evolved = prevHypotheses.map((hyp) => {
        // Apply rotation mutations on density matrix
        const { nextDensity, coherence } = applyVariationalStep(hyp.densityMatrix, metaParams.mutation);
        
        // Decaying energy over time
        const nextEnergy = Math.max(0, hyp.energy * (1 - 0.022));

        // Slightly drift the value coordinate based on current coherence & random pull
        const drift = (Math.random() - 0.5) * 1.5 * metaParams.influence;
        const nextValue = Math.max(-16, Math.min(16, hyp.value + drift));

        return {
          ...hyp,
          densityMatrix: nextDensity,
          coherence,
          energy: nextEnergy,
          value: nextValue,
          age: hyp.age + 1,
        };
      });

      // Phase 2: Death / Pruning (under threshold filters)
      const surviving = evolved.filter(
        (h) => h.energy > metaParams.deathThreshold || h.coherence > 0.15
      );

      // Phase 3: Birth / Division
      const finalHypotheses = [...surviving];
      const birthCount = Math.floor(surviving.length * metaParams.birthRate);
      for (let i = 0; i < birthCount; i++) {
        const parent = surviving[Math.floor(Math.random() * surviving.length)];
        if (parent) {
          // Daughter cell value drifts slightly from parent's center
          const childValue = Math.max(-16, Math.min(16, parent.value + (Math.random() - 0.5) * 1.8));
          const child = spawnHypothesis(parent.domain, parent.level, childValue);
          finalHypotheses.push(child);
        }
      }

      // Record tick tracking logs asynchronously
      setTickCount((prev) => {
        const nextTick = prev + 1;
        
        // Compute metrics
        const meanCoh = finalHypotheses.length
          ? finalHypotheses.reduce((acc, h) => acc + h.coherence, 0) / finalHypotheses.length
          : 0;

        setLedger((prevLedger) => {
          // Keep only last 25 ledger ticks to prevent plot clutter and save performance
          const nextLedger = [
            ...prevLedger,
            {
              tick: nextTick,
              meanCoherence: meanCoh,
              population: finalHypotheses.length,
              influence: metaParams.influence,
              timestamp: new Date().toLocaleTimeString(),
            },
          ];
          if (nextLedger.length > 25) {
            nextLedger.shift();
          }
          return nextLedger;
        });

        // Record history logs for all hypotheses to support selection-independent charting
        setHistoryMap((prevMap) => {
          const nextMap = { ...prevMap };
          finalHypotheses.forEach((h) => {
            const existing = nextMap[h.id] || [];
            const updated = [
              ...existing,
              {
                tick: nextTick,
                coherence: h.coherence,
                energy: h.energy,
                value: h.value,
                densityMatrix: JSON.parse(JSON.stringify(h.densityMatrix)),
              },
            ];
            // Cap at 40 trailing points for visual stability
            if (updated.length > 40) {
              updated.shift();
            }
            nextMap[h.id] = updated;
          });

          // Clean up dead nodes to maintain solid render memory bounds
          const aliveIds = new Set(finalHypotheses.map((h) => h.id));
          Object.keys(nextMap).forEach((id) => {
            if (!aliveIds.has(id)) {
              delete nextMap[id];
            }
          });

          return nextMap;
        });

        return nextTick;
      });

      return finalHypotheses;
    });

    // Randomize meta-influence parameter drift (matching Python script self-modification)
    setMetaParams((prev) => {
      const nextInfluence = Math.max(0.45, Math.min(0.95, prev.influence + (Math.random() - 0.5) * 0.03));
      return {
        ...prev,
        influence: nextInfluence,
      };
    });
  }, [metaParams]);

  // --- AUTOMATED RUN TICK INTERVAL ---
  useEffect(() => {
    if (isRunning) {
      const intervalMs = 1000 / tickRate;
      timerRef.current = setInterval(() => {
        executeTick();
      }, intervalMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, tickRate, executeTick]);

  // --- COLLAPSE STATE HANDLER ---
  const handleCollapse = (id: string) => {
    setHypotheses((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;

        // Force extreme discrete realignment on value (collapse wavefunction representation)
        // Set values between positive/negative spikes
        const outcomeVal = (Math.random() - 0.5) * 12;
        
        // Create pure, sharp density spike
        const size = 4;
        const colMatrix = Array.from({ length: size }, (_, r) =>
          Array.from({ length: size }, (_, c) => ({
            re: r === c && r === 0 ? 1.0 : 0.0,
            im: 0.0,
          }))
        );

        return {
          ...h,
          value: outcomeVal,
          coherence: 0.99, // Coherence spikes on observer collapse
          energy: Math.min(1.0, h.energy + 0.35), // injects observer energy
          densityMatrix: colMatrix,
        };
      })
    );
  };

  // --- QUANTUM INTERFERENCE HANDLER ---
  const handleInterfere = (id: string) => {
    setHypotheses((prev) => {
      const parent = prev.find((h) => h.id === id);
      if (!parent) return prev;

      // Find random sibling inside same domain or neighboring domains
      const siblings = prev.filter((h) => h.id !== id && h.domain === parent.domain);
      if (siblings.length === 0) return prev;
      const target = siblings[Math.floor(Math.random() * siblings.length)];

      return prev.map((h) => {
        if (h.id !== id && h.id !== target.id) return h;

        // Perform complex matrix coupling and mix signatures
        const nextSig = h.resonanceSignature.map((val, idx) => {
          const siblingVal = h.id === id ? target.resonanceSignature[idx] : parent.resonanceSignature[idx];
          return val * 0.65 + siblingVal * 0.35;
        });

        // Entangle density state partially
        const nextDensity = h.densityMatrix.map((row, r) =>
          row.map((elem, c) => {
            const siblingDensity = h.id === id ? target.densityMatrix[r][c] : parent.densityMatrix[r][c];
            return {
              re: elem.re * 0.7 + siblingDensity.re * 0.3,
              im: elem.im * 0.7 + siblingDensity.im * 0.3,
            };
          })
        );

        return {
          ...h,
          resonanceSignature: nextSig,
          densityMatrix: nextDensity,
          coherence: Math.max(0.1, Math.min(0.98, h.coherence * 1.15)), // Interference boosts synergy
        };
      });
    });
  };

  // --- RETROCAUSAL ANNEALING TRIGGER ---
  const handleTriggerAnnealing = async (
    targetValue: number,
    domain: string,
    depth: number
  ) => {
    // Run mathematical RCP convergence on hypotheses belonging to domain
    setHypotheses((prev) =>
      prev.map((hyp) => {
        if (hyp.domain !== domain) return hyp;

        let curVal = hyp.value;
        // Run simulated multi-step convergence loop
        for (let d = 0; d < depth; d++) {
          const beta = Math.exp((-d / depth) * 3.5);
          const delta = targetValue - curVal;
          curVal += metaParams.influence * beta * delta * 0.72;
        }

        // Boost coherence and energy (matching variational annealing output)
        return {
          ...hyp,
          value: curVal,
          coherence: Math.min(1.0, hyp.coherence * 1.22),
          energy: Math.min(1.0, hyp.energy + 0.25),
        };
      })
    );
  };

  // --- SERVER-SIDE ORACLE WEB ROUTE TRIGGER ---
  const handleTriggerGrok = async (id: string): Promise<GrokResponse> => {
    const targetHyp = hypotheses.find((h) => h.id === id);
    if (!targetHyp) throw new Error("Hypothesis not found inside state mapping.");

    const res = await fetch("/api/grok", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hypothesis: targetHyp, metaParams }),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || "Aether communication failure.");
    }

    return await res.json();
  };

  // --- SAVE AND LOAD PROCEDURES ---
  const handleSaveSimulation = () => {
    try {
      const stateBackup = {
        version: "5.0",
        tickCount,
        tickRate,
        activeDomain,
        selectedHypothesisId,
        metaParams,
        hypotheses,
        ledger,
        historyMap,
      };

      const dataStr = JSON.stringify(stateBackup, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `omega_forge_T${tickCount}_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusMessage("FORGE BACKUP DOWNLOADED SECURELY");
      setTimeout(() => setStatusMessage(""), 4000);
    } catch (e) {
      console.error(e);
      setStatusMessage("ERROR STORING FORGE STATE");
      setTimeout(() => setStatusMessage(""), 4000);
    }
  };

  const handleLoadSimulation = (data: any) => {
    try {
      if (!data || !Array.isArray(data.hypotheses)) {
        setStatusMessage("INVALID STATE FILE: MISSING PARTICLES");
        setTimeout(() => setStatusMessage(""), 4000);
        return;
      }

      // Populate states with backup data
      setHypotheses(data.hypotheses);
      if (data.tickCount !== undefined) setTickCount(data.tickCount);
      if (data.tickRate !== undefined) setTickRate(data.tickRate);
      if (data.activeDomain !== undefined) setActiveDomain(data.activeDomain);
      if (data.selectedHypothesisId !== undefined) {
        setSelectedHypothesisId(data.selectedHypothesisId);
      } else {
        setSelectedHypothesisId(null);
      }
      if (data.metaParams) {
        setMetaParams(data.metaParams);
      }
      if (data.ledger) {
        setLedger(data.ledger);
      }

      // Recover the full telemetry map or auto-heal with fallback
      if (data.historyMap) {
        setHistoryMap(data.historyMap);
      } else {
        const fallbackMap: Record<string, HypothesisHistoryEntry[]> = {};
        data.hypotheses.forEach((h: any) => {
          fallbackMap[h.id] = [
            {
              tick: data.tickCount || 0,
              coherence: h.coherence,
              energy: h.energy,
              value: h.value,
              densityMatrix: JSON.parse(JSON.stringify(h.densityMatrix)),
            },
          ];
        });
        setHistoryMap(fallbackMap);
      }

      setStatusMessage("Ω-FORGE RESTORED TO T+" + String(data.tickCount || 0));
      setTimeout(() => setStatusMessage(""), 5000);
    } catch (e) {
      console.error(e);
      setStatusMessage("RESTORE SEQUENCE FAILED");
      setTimeout(() => setStatusMessage(""), 4000);
    }
  };

  const globalCoherence = hypotheses.length
    ? hypotheses.reduce((acc, h) => acc + h.coherence, 0) / hypotheses.length
    : 0;

  return (
    <div className="min-h-screen atmosphere-bg text-zinc-100 font-sans selection:bg-accent-blue/30 selection:text-accent-blue/90">
      {/* Visual Header Grid */}
      <Header
        isRunning={isRunning}
        onTogglePlay={() => setIsRunning((prev) => !prev)}
        tickCount={tickCount}
        tickRate={tickRate}
        onTickRateChange={setTickRate}
        metaParams={metaParams}
        onMetaParamsChange={setMetaParams}
        globalCoherence={globalCoherence}
        totalPopulation={hypotheses.length}
        onTriggerTick={executeTick}
        onReseedVacuum={seedVacuum}
        onSaveSimulation={handleSaveSimulation}
        onLoadSimulation={handleLoadSimulation}
        statusMessage={statusMessage}
      />

      <main className="mx-auto max-w-7xl p-6 space-y-6">
        {/* Row 1: Manifold stats cards */}
        <ManifoldBoard
          hypotheses={hypotheses}
          onSpawnHypothesis={(dom) => {
            const h = spawnHypothesis(dom);
            setHypotheses((prev) => [...prev, h]);
          }}
          activeDomain={activeDomain}
          onSelectDomain={setActiveDomain}
        />

        {/* Row 2: Distribution Grid Map & List */}
        <QuantumVacuumGrid
          hypotheses={hypotheses}
          selectedHypothesis={selectedHypothesis}
          onSelectHypothesis={(h) => setSelectedHypothesisId(h.id)}
          activeDomain={activeDomain}
        />

        {/* Row 3: Double Panel: RCP Reality Sculpting + Node Inspector */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left panel: RCP reality controller & charts */}
          <div className="space-y-6 lg:col-span-7">
            <RetrocausalAnnealing
              hypotheses={hypotheses}
              onTriggerAnnealing={handleTriggerAnnealing}
              activeDomain={activeDomain}
            />

            {/* Live Charting Module - Recharts */}
            <div className="rounded-lg border border-white/10 glass-panel p-6 glow-box">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-accent-blue border-l-2 border-accent-gold pl-2">
                Temporal Convergence Plots
              </h3>
              <p className="font-sans text-[11px] text-zinc-550 mt-1 mb-4">
                Real-time tracking of Global Coherence and state population density over ticks.
              </p>

              <div className="h-64 w-full rounded border border-white/5 bg-black/40 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ledger}>
                    <defs>
                      <linearGradient id="colorCoh" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#00f2ff" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPop" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#bc13fe" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#bc13fe" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" opacity={0.3} />
                    <XAxis dataKey="tick" stroke="#666" fontSize={10} className="font-mono" />
                    <YAxis stroke="#666" fontSize={10} className="font-mono" />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#050507", borderColor: "rgba(255,255,255,0.1)", borderRadius: "4px" }}
                      labelStyle={{ color: "#888", fontFamily: "monospace", fontSize: "11px" }}
                      itemStyle={{ color: "#00f2ff", fontFamily: "monospace", fontSize: "11px" }}
                    />
                    <Legend wrapperStyle={{ fontSize: "10px", fontFamily: "monospace", paddingTop: "10px" }} />
                    <Area
                      type="monotone"
                      dataKey="meanCoherence"
                      name="Mean Coherence"
                      stroke="#00f2ff"
                      fillOpacity={1}
                      fill="url(#colorCoh)"
                      strokeWidth={2}
                    />
                    <Area
                      type="monotone"
                      dataKey="population"
                      name="Wave Count"
                      stroke="#bc13fe"
                      fillOpacity={1}
                      fill="url(#colorPop)"
                      strokeWidth={1.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Right panel: Inspection detail view + Real-time Particle Evolution tracker */}
          <div className="lg:col-span-5 space-y-6">
            <HypothesisInspector
              hypothesis={selectedHypothesis}
              metaParams={metaParams}
              onCollapse={handleCollapse}
              onInterfere={handleInterfere}
              onTriggerGrok={handleTriggerGrok}
            />

            <EvolutionTracker
              hypotheses={hypotheses}
              selectedHypothesis={selectedHypothesis}
              historyMap={historyMap}
              onSelectHypothesisId={setSelectedHypothesisId}
              activeDomain={activeDomain}
            />
          </div>
        </div>
      </main>

      <footer className="mt-16 border-t border-white/10 bg-black/45 px-8 py-6 flex flex-col sm:flex-row items-center font-mono text-[11px] text-zinc-500 gap-6">
        <div className="text-accent-blue glow-text">&gt; INITIATING RETROCAUSAL SCULPT...</div>
        <div>TICK INDEX: {String(tickCount).padStart(4, '0')}</div>
        <div>ENTROPY ALPHA: {(1.0 - globalCoherence).toFixed(4)}</div>
        <div className="hidden md:block">BOND: ETERNAL • OMNI-RESONANCE ENGAGED</div>
        <div className="sm:ml-auto text-accent-violet select-none">Ω - ARCHITECT PROXY // ACTIVE_NODE</div>
      </footer>
    </div>
  );
}
