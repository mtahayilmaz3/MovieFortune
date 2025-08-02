const { connectMongoDB } = require('./mongoDb');

// MongoDB bağlantı testi
async function testConnection() {
    try {
        console.log('MongoDB bağlantısı test ediliyor...');
        await connectMongoDB();
        console.log('✅ MongoDB bağlantısı başarılı!');
        process.exit(0);
    } catch (error) {
        console.error('❌ MongoDB bağlantı hatası:', error.message);
        process.exit(1);
    }
}

testConnection();
