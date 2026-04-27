const { connectMongo } = require("./db/connect");
const { createApp } = require("./app");
const { loadEnv } = require("./config/env");

loadEnv();

const PORT = process.env.PORT || 5000;

async function main() {
  await connectMongo();
  const app = createApp();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`SERENITY server listening on port ${PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server:", err);
  process.exit(1);
});

