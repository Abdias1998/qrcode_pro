const sharp = require('sharp');

async function createLogo() {
  try {
    await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 4,
        background: { r: 70, g: 130, b: 180, alpha: 1 } // Steel Blue color
      }
    })
    .png()
    .toFile('logo.p,g');
    console.log('Nouveau logo de remplacement (logo.png) créé avec succès.');
  } catch (error) {
    console.error('Erreur lors de la création du logo de remplacement:', error);
  }
}

createLogo();
