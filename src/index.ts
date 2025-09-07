import app from './app';
import { ensureTables, seedAdminIfNeeded } from './db/bootstrap';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

ensureTables();
seedAdminIfNeeded();

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
