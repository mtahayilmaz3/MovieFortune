const mysql = require('mysql2');
require('dotenv').config();

// Environment-based database connection
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'moviefortune',
    database: process.env.DB_NAME || 'moviefortune_db',
};

// Production'da PlanetScale URL varsa onu kullan
if (process.env.PLANETSCALE_DATABASE_URL) {
    // PlanetScale connection string parse et
    const url = new URL(process.env.PLANETSCALE_DATABASE_URL);
    dbConfig.host = url.hostname;
    dbConfig.user = url.username;
    dbConfig.password = url.password;
    dbConfig.database = url.pathname.substring(1);
    dbConfig.ssl = { rejectUnauthorized: true };
}

const db = mysql.createConnection(dbConfig);

db.connect((err) => {
    if (err) {
        console.error('MySQL bağlantı hatası:', err);
        return;
    }
    console.log(`MySQL veritabanına bağlandı! (${process.env.NODE_ENV || 'development'})`);
});

module.exports = db;
