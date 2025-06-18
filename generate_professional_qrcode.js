const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const sharp = require('sharp');

const config = {
    dataFilePath: 'data.json',
    templateFilePath: 'template.html',
    styleFilePath: 'style.css',
    logoPath: 'logo.png',
    outputDir: 'generated',
    qrCodeSize: 480, // Taille du QR code en pixels
    logoSize: 100,    // Taille du logo en pixels
};

function setupOutputDirectory() {
    if (fs.existsSync(config.outputDir)) {
        fs.rmSync(config.outputDir, { recursive: true, force: true });
    }
    fs.mkdirSync(config.outputDir, { recursive: true });
    fs.copyFileSync(config.styleFilePath, path.join(config.outputDir, 'style.css'));
    fs.copyFileSync(config.logoPath, path.join(config.outputDir, 'logo.png'));
}

async function generateQrCodeWithLogo(item, templateHtml) {
    console.log(`\n--- Génération pour ${item.name} (ID: ${item.id}) ---`);

    // 1. Générer la page HTML
    const finalHtml = templateHtml
        .replace(new RegExp('{{name}}', 'g'), item.name)
        .replace(new RegExp('{{phone}}', 'g'), item.phone)
        .replace(new RegExp('{{email}}', 'g'), item.email);

    const htmlFileName = `details_${item.id}.html`;
    const htmlOutputPath = path.join(config.outputDir, htmlFileName);
    fs.writeFileSync(htmlOutputPath, finalHtml);
    console.log(`Page de détails générée : ${htmlOutputPath}`);

    // 2. Générer le QR code de base en mémoire (buffer)
    const qrCodeContent = `file://${path.resolve(htmlOutputPath)}`;
    const qrCodeBuffer = await QRCode.toBuffer(qrCodeContent, {
        errorCorrectionLevel: 'H', // Haute correction d'erreur, indispensable pour mettre un logo
        width: config.qrCodeSize,
        margin: 1,
    });

    // 3. Préparer le logo
    const logoBuffer = await sharp(config.logoPath)
        .resize(config.logoSize, config.logoSize)
        .toBuffer();

    // 4. Superposer le logo sur le QR code
    const qrCodeFileName = `qrcode_${item.id}.png`;
    const qrCodeOutputPath = path.join(config.outputDir, qrCodeFileName);

    await sharp(qrCodeBuffer)
        .composite([{
            input: logoBuffer,
            gravity: 'center',
        }])
        .toFile(qrCodeOutputPath);

    console.log(`QR code généré : ${qrCodeOutputPath}`);
}

async function main() {
    console.log("Démarrage de la génération des QR codes professionnels...");
    setupOutputDirectory();

    const dataArray = JSON.parse(fs.readFileSync(config.dataFilePath, 'utf-8'));
    const templateHtml = fs.readFileSync(config.templateFilePath, 'utf-8');

    for (const item of dataArray) {
        await generateQrCodeWithLogo(item, templateHtml);
    }

    console.log("\nOpération terminée. Tous les fichiers ont été générés avec succès.");
}

main().catch(error => {
    console.error("\nUne erreur critique est survenue :", error);
});
