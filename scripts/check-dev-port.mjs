import net from 'node:net';

const port = Number(process.env.PORT || 3000);
const host = process.env.HOSTNAME || '0.0.0.0';

const tester = net.createServer();

tester.once('error', (error) => {
  if (error && typeof error === 'object' && 'code' in error && error.code === 'EADDRINUSE') {
    console.error('');
    console.error(`[dev:guard] Port ${port} is already in use.`);
    console.error('[dev:guard] Another Next.js dev server is likely already running for this project.');
    console.error('[dev:guard] Stop the existing dev server before starting a new one to prevent .next cache/chunk corruption.');
    console.error('');
    process.exit(1);
  }

  console.error(`[dev:guard] Could not verify port ${port}: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});

tester.once('listening', () => {
  tester.close(() => {
    process.exit(0);
  });
});

tester.listen(port, host);
