import { useHealthScore, useForecast } from "@/hooks/use-analytics";
import { Activity, ShieldAlert, Zap, TrendingUp, AlertTriangle } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function Health() {
  const { data: health, isLoading: healthLoading } = useHealthScore();
  const { data: forecast, isLoading: forecastLoading } = useForecast();

  const isLoading = healthLoading || forecastLoading;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-[300px] rounded-2xl" />
          <Skeleton className="h-[300px] rounded-2xl" />
        </div>
      </div>
    );
  }

  const score = health?.score || 0;
  let scoreColor = "text-emerald-500";
  let bgGradient = "from-emerald-500/20 to-transparent";
  if (score < 50) {
    scoreColor = "text-rose-500";
    bgGradient = "from-rose-500/20 to-transparent";
  } else if (score < 75) {
    scoreColor = "text-amber-500";
    bgGradient = "from-amber-500/20 to-transparent";
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Financial Health</h1>
        <p className="text-muted-foreground mt-1">AI-driven assessment of your financial stability.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-1 glass-card rounded-3xl p-8 relative overflow-hidden bg-gradient-to-b ${bgGradient}`}>
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-background/50 rounded-full blur-2xl" />
          <h3 className="text-lg font-semibold flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5" /> Health Score
          </h3>
          
          <div className="flex flex-col items-center justify-center my-8">
            <div className="relative">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle cx="96" cy="96" r="80" className="stroke-muted/40 fill-none" strokeWidth="12" />
                <circle 
                  cx="96" cy="96" r="80" 
                  className={`fill-none ${scoreColor.replace('text-', 'stroke-')}`} 
                  strokeWidth="12" 
                  strokeDasharray={`${(score / 100) * 502} 502`} 
                  strokeLinecap="round" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-black ${scoreColor}`}>{score}</span>
                <span className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-1">/ 100</span>
              </div>
            </div>
            <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-background/80 shadow-sm border border-border/50 text-sm font-bold">
              {health?.riskLevel === 'High' ? <AlertTriangle className="w-4 h-4 text-rose-500"/> : <ShieldAlert className="w-4 h-4 text-emerald-500" />}
              Risk Level: <span className={scoreColor}>{health?.riskLevel}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> Expense Forecast (Next 3 Months)
            </h3>
            <div className="flex items-end gap-4 mb-6">
              <div>
                <p className="text-sm text-muted-foreground font-semibold">Predicted Next Month</p>
                <h4 className="text-3xl font-bold text-foreground">
                  ${forecast?.predictedExpense.toLocaleString(undefined, {maximumFractionDigits: 0})}
                </h4>
              </div>
              <div className="pb-1">
                <span className="px-2.5 py-1 text-xs font-bold rounded-md bg-primary/10 text-primary">
                  {forecast?.confidence}% AI Confidence
                </span>
              </div>
            </div>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecast?.chartData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', backgroundColor: 'hsl(var(--card))' }}
                  />
                  <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorForecast)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" /> Actionable Advice
            </h3>
            <ul className="space-y-3">
              {health?.suggestions?.map((sug, i) => (
                <li key={i} className="flex gap-3 text-sm p-4 rounded-xl bg-muted/30 border border-border/40">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 text-primary font-bold text-xs">
                    {i + 1}
                  </div>
                  <span className="text-foreground leading-relaxed">{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
