require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./scripts/seed');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
