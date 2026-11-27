import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if(!process.env.MONGODB_URI){
      console.log("MONGODB_URI missing in Render Environment");
      process.exit(1);
    }
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database] Error: ${error.message}`);
    process.exit(1);
  }
};
export default connectDB;