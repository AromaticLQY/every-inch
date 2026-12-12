import { processOneJob } from '../src/server/worker.ts';
import { previewMode } from '../src/server/db.ts';
if (previewMode())
    throw new Error('Worker requires persistent local database; read-only preview cannot execute jobs.');
let stopping = false;
process.on('SIGTERM', () => { stopping = true; });
process.on('SIGINT', () => { stopping = true; });
const once = process.argv.includes('--once');
do {
    const job = await processOneJob();
    if (job)
        console.log(JSON.stringify({ jobId: job.id, status: job.status, attempts: job.attempts }));
    if (once)
        break;
    if (!job)
        await new Promise(resolve => setTimeout(resolve, 1000));
} while (!stopping);
