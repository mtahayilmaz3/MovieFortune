const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',           // MySQL kullanıcı adı
    password: 'moviefortune', // Şifreniz
    database: 'moviefortune_db', // Veritabanı adı
});

db.connect((err) => {
    if (err) {
        console.error('MySQL bağlantı hatası:', err);
        return;
    }
    console.log('MySQL veritabanına bağlandı!');
});

module.exports = db;
