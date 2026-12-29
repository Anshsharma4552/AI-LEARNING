import mongoose from 'mongoose';

// Cache the connection across warm serverless invocations on Vercel
// so each request does not open a brand new MongoDB connection pool.
let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async () => {
    if (cached.conn && mongoose.connection.readyState === 1) {
        return cached.conn;
    }

    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI environment variable is not defined');
    }

    if (!cached.promise) {
        cached.promise = mongoose
            .connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 10000,
                maxPoolSize: 5,
            })
            .then((mongooseInstance) => {
                console.log(`MongoDB connected ${mongooseInstance.connection.host}`);
                return mongooseInstance;
            });
    }

    try {
        cached.conn = await cached.promise;
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        cached.conn = null;
        console.error(`Error connecting to MongoDB: ${error.message}`);
        throw error;
    }
};

export default connectDB;
