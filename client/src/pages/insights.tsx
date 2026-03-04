import { useSuggestions, useGenerateSuggestions } from "@/hooks/use-insights";
import { useMonthlyReports, useGenerateMonthlyReport } from "@/hooks/use-reports";
import { Lightbulb, FileText, Sparkles, RefreshCcw, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";

export default function Insights() {
  const { data: suggestions, isLoading: sLoading } = useSuggestions();
  const generateSug = useGenerateSuggestions();
  
  const { data: reports, isLoading: rLoading } = useMonthlyReports();
  const generateRep = useGenerateMonthlyReport();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">AI Insights & Reports</h1>
        <p className="text-muted-foreground mt-1">Deep analysis of your spending habits powered by AI.</p>
      </div>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-amber-500" /> Smart Suggestions
          </h2>
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-xl gap-2 hover:bg-amber-500/10 hover:text-amber-600 hover:border-amber-200 transition-colors"
            onClick={() => generateSug.mutate()}
            disabled={generateSug.isPending}
          >
            <RefreshCcw className={`w-4 h-4 ${generateSug.isPending ? 'animate-spin' : ''}`} />
            {generateSug.isPending ? 'Analyzing...' : 'Refresh Insights'}
          </Button>
        </div>

        {sLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
        ) : suggestions?.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl text-muted-foreground flex flex-col items-center justify-center">
            <Sparkles className="w-10 h-10 mb-3 opacity-30 text-amber-500" />
            <p>No suggestions yet. Click refresh to let AI analyze your transactions.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {suggestions?.map((sug) => (
              <div key={sug.id} className="glass-card p-5 rounded-2xl border-l-4 border-l-amber-400 group hover:-translate-y-1 transition-transform">
                <div className="flex items-start gap-3">
                  <div className="mt-1 bg-amber-500/10 p-2 rounded-lg text-amber-600">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1 capitalize tracking-wide text-xs text-amber-600/80">
                      {sug.category || "General Insight"}
                    </h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{sug.suggestionText}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" /> Monthly Reports
          </h2>
          <Button 
            className="rounded-xl gap-2 shadow-lg shadow-primary/20"
            onClick={() => generateRep.mutate()}
            disabled={generateRep.isPending}
          >
            <Sparkles className="w-4 h-4" />
            {generateRep.isPending ? 'Generating...' : 'Generate Report'}
          </Button>
        </div>

        {rLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-40 rounded-2xl" />
            <Skeleton className="h-40 rounded-2xl" />
          </div>
        ) : reports?.length === 0 ? (
          <div className="glass-card p-10 text-center rounded-2xl text-muted-foreground flex flex-col items-center justify-center">
            <Calendar className="w-10 h-10 mb-3 opacity-30 text-primary" />
            <p>No reports generated yet. Click the button to create one for this month.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {reports?.sort((a,b) => b.month.localeCompare(a.month)).map((report) => (
              <div key={report.id} className="glass-card rounded-2xl overflow-hidden">
                <div className="bg-primary/5 p-5 border-b border-border/50 flex items-center justify-between">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" /> 
                    {format(parseISO(`${report.month}-01`), 'MMMM yyyy')}
                  </h3>
                  <div className="flex items-center gap-4 text-sm font-semibold">
                    <div className="text-emerald-500">In: ${Number(report.totalIncome).toLocaleString()}</div>
                    <div className="text-rose-500">Out: ${Number(report.totalExpense).toLocaleString()}</div>
                  </div>
                </div>
                <div className="p-6">
                  <div className="mb-4 text-sm font-bold text-muted-foreground">
                    Top Spend Category: <span className="text-foreground bg-secondary px-2 py-1 rounded-md ml-1">{report.biggestCategory}</span>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-xl border border-border/50 text-sm leading-relaxed">
                    <p className="font-semibold text-primary mb-2 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" /> AI Summary
                    </p>
                    {report.aiSummary}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
