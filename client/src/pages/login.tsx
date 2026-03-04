import { Button } from "@/components/ui/button";
import { LineChart, ShieldCheck, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function Login() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 max-w-md w-full mx-4"
      >
        <div className="glass-card p-10 rounded-3xl text-center border-t border-white/20 dark:border-white/5">
          <div className="mx-auto w-16 h-16 mb-8 rounded-2xl bg-gradient-to-tr from-primary to-blue-400 flex items-center justify-center shadow-xl shadow-primary/30">
            <LineChart className="w-8 h-8 text-white" />
          </div>
          
          <h1 className="text-3xl font-extrabold mb-3 bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/60">
            Nova Finance
          </h1>
          <p className="text-muted-foreground mb-8">
            AI-powered personal accounting. Clear, minimal, and brilliantly insightful.
          </p>

          <div className="space-y-4 mb-10 text-left px-4">
            <div className="flex items-center gap-3 text-sm font-medium">
              <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <ShieldCheck className="w-4 h-4" />
              </div>
              Secure & Private
            </div>
            <div className="flex items-center gap-3 text-sm font-medium">
              <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                <Zap className="w-4 h-4" />
              </div>
              AI-Driven Insights
            </div>
          </div>

          <Button 
            onClick={() => window.location.href = "/api/login"}
            className="w-full py-6 text-lg rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5"
            size="lg"
          >
            Continue with Replit
          </Button>
          <p className="mt-6 text-xs text-muted-foreground/80">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
