import { useState, type FormEvent } from "react";
import { Activity, LogIn, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApiStore } from "@/monitoring/api-store";
import { MINESAFE_API_BASE } from "@/monitoring/api";

export function ApiConnection() {
  const access = useApiStore((s) => s.access);
  const username = useApiStore((s) => s.username);
  const loading = useApiStore((s) => s.loading);
  const error = useApiStore((s) => s.error);
  const lastSynced = useApiStore((s) => s.lastSynced);
  const login = useApiStore((s) => s.login);
  const logout = useApiStore((s) => s.logout);
  const syncAlerts = useApiStore((s) => s.syncAlerts);
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLocalError("");
    try { await login(user.trim(), password); setPassword(""); }
    catch (reason) { setLocalError(reason instanceof Error ? reason.message : "Unable to sign in."); }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-fg">MineSafe backend connection</p>
          <p className="mt-1 break-all font-mono text-xs text-muted">{MINESAFE_API_BASE}</p>
        </div>
        <Badge tone={access ? "normal" : "offline"}><span className={`mr-1.5 inline-block size-1.5 rounded-full ${access ? "bg-emerald-400" : "bg-slate-500"}`} />{access ? "Authenticated" : "Not signed in"}</Badge>
      </div>
      {access ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <p className="mr-auto text-sm text-muted">Session active{username ? ` · ${username}` : ""}{lastSynced ? ` · Synced ${new Date(lastSynced).toLocaleTimeString()}` : ""}</p>
          <Button type="button" variant="outline" disabled={loading} onClick={() => void syncAlerts()}><RefreshCw className="mr-2 size-3.5" />Refresh alerts</Button>
          <Button type="button" variant="ghost" onClick={logout}><LogOut className="mr-2 size-3.5" />Sign out</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-xs text-muted">Username<input autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} required className="h-10 rounded-md border border-border bg-bg px-3 text-sm text-fg outline-none focus:border-emerald-500" /></label>
          <label className="grid gap-1 text-xs text-muted">Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="h-10 rounded-md border border-border bg-bg px-3 text-sm text-fg outline-none focus:border-emerald-500" /></label>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3"><Button type="submit" disabled={loading}><LogIn className="mr-2 size-3.5" />{loading ? "Connecting…" : "Connect to backend"}</Button><span className="text-xs text-muted">Uses your existing Django JWT login. Credentials are not stored.</span></div>
        </form>
      )}
      {(error || localError) && <p role="alert" className="mt-3 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">{localError || error}{/** API host CORS errors need backend configuration. */}</p>}
      <p className="mt-3 flex items-start gap-2 text-xs text-muted"><Activity className="mt-0.5 size-3.5 shrink-0" />JWTs are held in session storage for this browser tab and cleared when you sign out. The app polls alerts every 20 seconds.</p>
    </section>
  );
}
