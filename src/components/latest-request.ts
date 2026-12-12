/** One read stream per owner. Stale responses cannot replace a newer view. No data cache. */
export class LatestRequest {
  private revision = 0;
  private controller?: AbortController;

  cancel() {
    this.revision += 1;
    this.controller?.abort();
    this.controller = undefined;
  }

  async run<T>(read: (signal: AbortSignal) => Promise<T>, commit: (value: T) => void): Promise<boolean> {
    this.cancel();
    const revision = this.revision;
    const controller = new AbortController();
    this.controller = controller;
    try {
      const value = await read(controller.signal);
      if (revision !== this.revision || controller.signal.aborted) return false;
      commit(value);
      return true;
    } catch (error) {
      if (revision !== this.revision || controller.signal.aborted) return false;
      throw error;
    } finally {
      if (revision === this.revision) this.controller = undefined;
    }
  }
}
