const fs = require('fs');
const QrCodeWithLogo = require('qrcode-with-logos');

// Lire les données depuis data.json
const data = JSON.parse(fs.readFileSync('data.json', 'utf-8'));

// S'assurer que le dossier qrcodes existe
if (!fs.existsSync('qrcodes')) {
    fs.mkdirSync('qrcodes');
}

// Générer un QR code pour chaque élément dans data.json
data.forEach(item => {
    const content = JSON.stringify(item);
    const qrCodeName = `qrcodes/qrcode_${item.id}.png`;

    let qrCode = new QrCodeWithLogo({
        content: content,
        width: 380,
        image: qrCodeName,
        logo: {
            src: "./logo.png"
        }
    });

    qrCode.getCanvas().then(canvas => {
        let stream = canvas.createPNGStream();
        let out = fs.createWriteStream(qrCodeName);
        stream.pipe(out);
        out.on('finish', () => console.log(`Le QR code pour l'ID ${item.id} a été généré avec succès.`));
    });
});
