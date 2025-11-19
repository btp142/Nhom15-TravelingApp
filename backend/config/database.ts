import mongoose from 'mongoose';
import * as dotenv from 'dotenv'; 

dotenv.config();

export const connect = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGO_URL as string);
    
    console.log("Kết nối database thành công!");
  } catch (error) {
    console.error("Kết nối database không thành công!");
    console.error(error);
    process.exit(1);
  }
}