export type ProtocolVersion = [number, number, number];
export type VersionSource = 'bundled' | 'whatsapp-web' | 'baileys-repository';
type Lookup = () => Promise<{ version: unknown; isLatest: boolean }>;
type LookupResult = { source: VersionSource; result: 'selected' | 'unavailable' | 'rejected' };
export class ProtocolVersionRecovery {
  version: ProtocolVersion;
  source: VersionSource = 'bundled';
  attempts = 0;
  pending = false;
  rejected = new Set<string>();
  lookups: LookupResult[] = [];
  constructor(bundled: ProtocolVersion) { this.version = [...bundled]; }
  reject(): boolean {
    this.rejected.add(this.version.join('.'));
    this.pending = true;
    return this.attempts < 2;
  }
  reset(): void { this.attempts = 0; this.pending = false; this.rejected.clear(); }
  retryManually(): void {
    if (!this.pending) return;
    this.attempts = 0; this.rejected.clear(); this.rejected.add(this.version.join('.'));
  }
  async resolve(web: Lookup, repository: Lookup): Promise<boolean> {
    if (!this.pending) return true;
    if (this.attempts >= 2) return false;
    this.attempts++;
    this.lookups = [];
    for (const [source, lookup] of [['whatsapp-web', web], ['baileys-repository', repository]] as const) {
      try {
        const r = await lookup();
        const v = r.version;
        if (!r.isLatest || !Array.isArray(v) || v.length !== 3 || !v.every(n => Number.isSafeInteger(n) && n > 0)) {
          this.lookups.push({ source, result: 'unavailable' }); continue;
        }
        if (this.rejected.has(v.join('.'))) { this.lookups.push({ source, result: 'rejected' }); continue; }
        this.version = [v[0], v[1], v[2]]; this.source = source;
        this.lookups.push({ source, result: 'selected' }); this.pending = false;
        return true;
      } catch { this.lookups.push({ source, result: 'unavailable' }); }
    }
    return false;
  }
  snapshot() { return { version: this.version.join('.'), source: this.source, recoveryAttempts: this.attempts, recoveryPending: this.pending, lookups: this.lookups.map(v => ({ ...v })) }; }
}
