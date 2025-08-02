import mongoose from 'mongoose';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const response = {
    message: 'Test API is working!',
    method: req.method,
    timestamp: new Date().toISOString(),
    envStatus: {},
    mongoStatus: 'not checked',
  };

  // .env kontrolleri
  response.envStatus.MONGODB_URI = !!process.env.MONGODB_URI;
  response.envStatus.JWT_SECRET = !!process.env.JWT_SECRET;

  // Mongo bağlantısı test et
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not set.');
    }

    // Eğer zaten bağlıysa yeniden bağlanma
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }

    response.mongoStatus = 'connected ✅';
  } catch (err) {
    response.mongoStatus = 'error ❌';
    response.mongoError = err.message;
  }

  return res.status(200).json(response);
}
