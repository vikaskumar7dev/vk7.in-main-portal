import { listSyncRuns } from "@/lib/social-hub/repository";

export default async function AdminLogsPage() {
  const runs = await listSyncRuns(50);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-foreground/10 bg-background/80 p-6 shadow-sm">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">Logs</p>
        <h2 className="mt-3 text-3xl font-black tracking-tight">Sync history</h2>
        <p className="mt-3 text-sm text-foreground/60">Use this stream to inspect provider failures, retry timing, and platform health changes.</p>
      </section>
      <div className="space-y-4">
        {runs.length ? runs.map((run) => (
          <div key={run.id} className="rounded-3xl border border-foreground/10 bg-background/80 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">{run.platform}</p>
                <h3 className="mt-2 text-xl font-bold">{run.status}</h3>
              </div>
              <span className="rounded-full bg-foreground/5 px-3 py-1 text-xs font-mono uppercase tracking-widest text-foreground/70">{new Date(run.startedAt).toLocaleString()}</span>
            </div>
            {run.errorMessage ? <p className="mt-3 text-sm text-red-400">{run.errorMessage}</p> : <p className="mt-3 text-sm text-foreground/60">{JSON.stringify(run.summary)}</p>}
          </div>
        )) : <div className="rounded-3xl border border-foreground/10 bg-background/80 p-6 text-sm text-foreground/60">No sync runs recorded yet.</div>}
      </div>
    </div>
  );
}

