const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let memoryMongo = null;

async function connectWithUri(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in environment");
  }

  try {
    await connectWithUri(uri);
    // eslint-disable-next-line no-console
    console.log("MongoDB connected");
  } catch (error) {
    // Dev-only fallback: auto-start an in-memory MongoDB when local Mongo is unavailable.
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.warn(`Primary MongoDB unavailable (${error.message}). Falling back to in-memory MongoDB.`);
      memoryMongo = await MongoMemoryServer.create();
      const memoryUri = memoryMongo.getUri("serenity");
      await connectWithUri(memoryUri);
      // eslint-disable-next-line no-console
      console.log("In-memory MongoDB connected for development");
      return;
    }

    throw new Error(
      `MongoDB connection failed. Ensure MongoDB is running and MONGODB_URI is correct. Details: ${error.message}`
    );
  }
}

module.exports = { connectMongo };

