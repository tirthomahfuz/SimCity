"use client";

import React, { useState } from "react";
import { Play, TrendingUp, TrendingDown, Layers, Settings, Users, ArrowRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

type Scenario = {
  type: string;
  magnitude: number;
  market: string;
  horizon: string;
};

type SimulationResult = {
  revenueDelta: number;
  aovDelta: number;
  churnDelta: number;
  chartData: { week: string; baseline: number; projected: number }[];
};

export default function SimMarketApp() {
  const [scenario, setScenario] = useState<Scenario>({
    type: "Pricing",
    magnitude: 3,
    market: "Urban Core",
    horizon: "90 Days",
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const handleRunSimulation = () => {
    setIsRunning(true);
    // Mock simulation delay
    setTimeout(() => {
      // Mock math logic based on scenario
      const isPriceIncrease = scenario.type === "Pricing" && scenario.magnitude > 0;
      
      const revBase = 100000;
      const data = [];
      for(let i=1; i<=12; i++) {
        const baseline = revBase + (i * 1000) + Math.random() * 5000;
        let projected = baseline;
        if (isPriceIncrease) {
           // Short term inelastic, long term slight churn => projected drops slightly over time compared to bump
           projected = baseline * (1 + (scenario.magnitude / 100)) - (i > 4 ? i * 800 : 0);
        } else if (scenario.type === "Promotion") {
           // Short term spike, long term flat
           projected = i < 4 ? baseline * 1.2 : baseline;
        }
        data.push({ week: `W${i}`, baseline: Math.round(baseline), projected: Math.round(projected) });
      }

      setResult({
        revenueDelta: isPriceIncrease ? 8.4 : 12.1,
        aovDelta: isPriceIncrease ? scenario.magnitude : -5,
        churnDelta: isPriceIncrease ? 1.2 : -0.5,
        chartData: data
      });
      setIsRunning(false);
    }, 1500);
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div style={{ paddingBottom: "var(--spacing-12)" }}>
          <h1 className="headline-md flex items-center gap-2">
            <Layers size={24} color="var(--color-primary)" />
            SimMarket
          </h1>
          <p className="label-sm" style={{ color: "var(--color-outline)", marginTop: "4px" }}>
            MVP v0.1 • The Digital Architect
          </p>
        </div>

        <nav className="flex flex-col gap-2">
          <NavItem icon={<Play size={18} />} label="Scenarios" active />
          <NavItem icon={<Users size={18} />} label="Population Data" />
          <NavItem icon={<Settings size={18} />} label="Settings" />
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <header className="flex justify-between items-center">
          <div>
            <h2 className="display-sm">Scenario Builder</h2>
            <p className="label-md">Define Variables & Run Simulation</p>
          </div>
          <button className="btn btn-secondary">
            Save Scenario
          </button>
        </header>

        {/* Builder Form */}
        <section className="surface-low flex gap-6" style={{ padding: "var(--spacing-6)" }}>
          <div className="flex-col gap-2" style={{ flex: 1 }}>
            <label className="label-sm">Decision Type</label>
            <select 
              className="input-field" 
              value={scenario.type} 
              onChange={e => setScenario({...scenario, type: e.target.value})}
            >
              <option>Pricing</option>
              <option>Promotion</option>
              <option>Launch</option>
            </select>
          </div>

          <div className="flex-col gap-2" style={{ flex: 1 }}>
            <label className="label-sm">Magnitude (%)</label>
            <input 
              type="number" 
              className="input-field data-value"
              value={scenario.magnitude} 
              onChange={e => setScenario({...scenario, magnitude: Number(e.target.value)})}
            />
          </div>

          <div className="flex-col gap-2" style={{ flex: 1 }}>
            <label className="label-sm">Target Market</label>
            <select 
              className="input-field"
              value={scenario.market} 
              onChange={e => setScenario({...scenario, market: e.target.value})}
            >
              <option>Urban Core</option>
              <option>Suburban</option>
              <option>National</option>
            </select>
          </div>

          <div className="flex flex-col justify-end" style={{ flex: "0 0 auto", alignItems: "flex-end" }}>
            <button 
              className="btn btn-primary" 
              onClick={handleRunSimulation}
              disabled={isRunning}
              style={{ width: "160px" }}
            >
              {isRunning ? "Simulating..." : "Run Simulation"}
              <ArrowRight size={18} />
            </button>
          </div>
        </section>

        {/* Results Dashboard */}
        {result ? (
          <section className="flex flex-col gap-12">
            <div>
              <h2 className="display-sm">Simulation Results</h2>
              <p className="label-md">Projected Outcomes • {scenario.horizon}</p>
            </div>
            
            <div className="flex gap-4">
              <KPICard 
                title="Projected Revenue" 
                value={`+$${(result.revenueDelta * 10243).toLocaleString()}`} 
                delta={result.revenueDelta} 
                suffix="%" 
              />
              <KPICard 
                title="Average Order Value" 
                value={`$${(42.50 * (1 + result.aovDelta/100)).toFixed(2)}`} 
                delta={result.aovDelta} 
                suffix="%" 
              />
              <KPICard 
                title="Est. Churn Risk" 
                value={`${(5.4 + result.churnDelta).toFixed(1)}%`} 
                delta={result.churnDelta} 
                suffix="%" 
                invertDeltaColor
              />
            </div>

            <div className="surface-low" style={{ padding: "var(--spacing-6)", height: "400px" }}>
              <div className="flex justify-between items-center" style={{ marginBottom: "var(--spacing-6)" }}>
                <h3 className="headline-md">Revenue Trajectory</h3>
                <div className="flex gap-4 label-sm">
                  <span className="flex items-center gap-1"><div style={{width: 12, height: 12, backgroundColor: "var(--color-outline)", borderRadius: 2}}></div> Baseline</span>
                  <span className="flex items-center gap-1"><div style={{width: 12, height: 12, backgroundColor: "var(--color-primary)", borderRadius: 2}}></div> Simulated</span>
                </div>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--color-surface-container-highest)', border: 'none', borderRadius: '12px', backdropFilter: 'blur(12px)' }} 
                    itemStyle={{ color: 'var(--color-on-surface)' }}
                  />
                  <Area type="monotone" dataKey="baseline" stroke="var(--color-outline-variant)" fillOpacity={0} strokeDasharray="5 5" />
                  <Area type="monotone" dataKey="projected" stroke="var(--color-primary)" strokeWidth={3} fill="url(#colorProjected)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        ) : (
          <section className="flex items-center justify-center surface-lowest" style={{ flex: 1, borderRadius: "12px", border: "1px dashed var(--color-outline-variant)" }}>
            <div className="flex flex-col items-center gap-4 py-32" style={{ opacity: 0.5 }}>
              <Layers size={48} />
              <div style={{ textAlign: "center" }}>
                <p className="headline-md">No Scenario Active</p>
                <p className="body-md">Configure parameters above to spin up the virtual consumer population.</p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

// Subcomponents

function NavItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <div 
      className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer ${active ? 'surface-high' : ''}`}
      style={{
        color: active ? "var(--color-on-surface)" : "var(--color-on-surface-variant)",
        transition: "all 0.2s"
      }}
    >
      {icon}
      <span style={{ fontWeight: 500 }}>{label}</span>
    </div>
  );
}

function KPICard({ title, value, delta, suffix = "", invertDeltaColor = false }: { title: string, value: string, delta: number, suffix?: string, invertDeltaColor?: boolean }) {
  const isPositive = delta >= 0;
  // For churn, negative delta is good (we want less churn), positive is bad
  const determineIsGood = () => {
    if (invertDeltaColor) return !isPositive;
    return isPositive;
  };
  const isGood = determineIsGood();

  return (
    <div className="surface-high p-6 flex flex-col gap-6" style={{ padding: "var(--spacing-6)", flex: 1 }}>
      <p className="label-md">{title}</p>
      
      <div className="flex items-end justify-between">
        <h3 className="display-sm data-value" style={{ fontSize: "2.5rem" }}>{value}</h3>
        <div className={`data-value flex items-center gap-1 ${isGood ? 'kpi-delta-positive' : 'kpi-delta-negative'}`}>
          {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          {Math.abs(delta).toFixed(1)}{suffix}
        </div>
      </div>
      
      <div className="flex flex-col gap-1">
        <p className="label-sm" style={{ color: "var(--color-outline)" }}>Confidence Interval</p>
        <div style={{ position: "relative", height: "4px", backgroundColor: "var(--color-surface-container-highest)", borderRadius: "2px", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: "20%", right: "20%", top: 0, bottom: 0, backgroundColor: "var(--color-tertiary)", opacity: 0.5 }}></div>
          <div style={{ position: "absolute", left: "45%", width: "10%", top: 0, bottom: 0, backgroundColor: "var(--color-tertiary)" }}></div>
        </div>
      </div>
    </div>
  );
}
