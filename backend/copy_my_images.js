const fs = require('fs');
const path = require('path');

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const cars = ['toyota', 'porsche', 'mercedes', 'bmw', 'audi', 'volkswagen', 'lexus', 'mazda', 'nissan', 'lamborghini'];

async function downloadImages() {
  console.log('Downloading real 3 distinct images for each car...');
  for (const car of cars) {
    for (let i = 1; i <= 3; i++) {
      const fileName = `${car}${i}.jpg`;
      const dest = path.join(uploadDir, fileName);
      try {
        // We use lock to ensure we get distinct images but they remain consistent across reloads
        const response = await fetch(`https://loremflickr.com/800/600/${car},auto?lock=${i}`);
        if (response.ok) {
          const buffer = await response.arrayBuffer();
          fs.writeFileSync(dest, Buffer.from(buffer));
        }
      } catch (e) {
        console.error(`Failed ${fileName}`);
      }
    }
  }
  
  // Download default-car.jpg fallback
  try {
    const fallbackResponse = await fetch(`https://loremflickr.com/800/600/car,placeholder`);
    if (fallbackResponse.ok) {
      const buffer = await fallbackResponse.arrayBuffer();
      fs.writeFileSync(path.join(__dirname, '../frontend/public/BMW.png'), Buffer.from(buffer));
      fs.writeFileSync(path.join(uploadDir, 'BMW.png'), Buffer.from(buffer));
      console.log('Created BMW.png fallback');
    }
  } catch(e) {}
  
  console.log('All real images downloaded successfully!');
}

downloadImages();
