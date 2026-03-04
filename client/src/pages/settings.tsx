import { useAuth } from "@/hooks/use-auth";
import { LogOut, User, Mail, Shield, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Settings() {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(document.documentElement.classList.contains("dark") ? "dark" : "light");

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-8 border-b border-border/50 flex items-center gap-6">
          <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-3xl font-bold border-2 border-primary/20 shadow-inner">
            {user?.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover rounded-xl" />
            ) : (
              user?.firstName?.charAt(0) || user?.email?.charAt(0) || "U"
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user?.firstName || "Account User"} {user?.lastName || ""}</h2>
            <p className="text-muted-foreground flex items-center gap-2 mt-1">
              <Mail className="w-4 h-4" /> {user?.email}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-md bg-emerald-500/10 text-emerald-500">
              <Shield className="w-3.5 h-3.5" /> Replit Authenticated
            </div>
          </div>
        </div>
        
        <div className="p-8 space-y-8">
          <div>
            <h3 className="text-lg font-bold mb-4">Appearance</h3>
            <div className="flex items-center justify-between p-4 rounded-xl border border-border/50 bg-background/50">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-amber-500" />}
                <div>
                  <p className="font-semibold text-sm">Theme Mode</p>
                  <p className="text-xs text-muted-foreground">Switch between light and dark aesthetics.</p>
                </div>
              </div>
              <Button variant="outline" onClick={toggleTheme} className="rounded-xl">
                {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-destructive mb-4">Danger Zone</h3>
            <div className="flex items-center justify-between p-4 rounded-xl border border-destructive/20 bg-destructive/5">
              <div className="flex items-center gap-3">
                <LogOut className="w-5 h-5 text-destructive" />
                <div>
                  <p className="font-semibold text-sm text-destructive">Sign Out</p>
                  <p className="text-xs text-destructive/70">End your current session.</p>
                </div>
              </div>
              <Button variant="destructive" onClick={() => logout()} className="rounded-xl shadow-lg shadow-destructive/20">
                Log Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
