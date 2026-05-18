import mongoose from 'mongoose'

const MONGO_URI = "mongodb+srv://dev:1@dev.excvpqk.mongodb.net/photo_sharing?appName=dev"

async function dbConnect() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Successfully connected to MongoDB Atlas!");
  }
  catch(error) {
    console.log("Unable to connect to MongoDB Atlas!");
    console.error(error);
  }
}

export default dbConnect;