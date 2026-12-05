import mongoose from "mongoose";

//Connect the application to MongoDB.
//Creates an asynchronous function.
//Connecting to a database takes time, so we use async.
async function connectDB() {
  try {
    //Make sure the MongoDB connection string exists.
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from the environment variables.");
    }
    //Connect Mongoose to MongoDB.
    await mongoose.connect(process.env.MONGODB_URI);

    //Display a success message after connecting.
    console.log(`MongoDB connected successfully: ${mongoose.connection.host}`);
  } catch (error) {
    //Display a success message after connecting
    console.log("MongoDB connection failed:", error.message);
    //Pass the error to the server startup process.
    throw error;
  }
}

export default connectDB;
