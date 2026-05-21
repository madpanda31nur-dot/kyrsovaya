const fs = require('fs');
const https = require('https');
const path = require('path');

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const cars = [
  { brand: 'Toyota', query: 'toyota,camry', count: 3 },
  { brand: 'Porsche', query: 'porsche,911', count: 3 },
  { brand: 'Mercedes', query: 'mercedes,benz', count: 3 },
  { brand: 'BMW', query: 'bmw,car', count: 3 },
  { brand: 'Audi', query: 'audi,car', count: 3 },
  { brand: 'Volkswagen', query: 'volkswagen,car', count: 3 },
  { brand: 'Lexus', query: 'lexus,car', count: 3 },
  { brand: 'Mazda', query: 'mazda,car', count: 3 },
  { brand: 'Nissan', query: 'nissan,car', count: 3 },
  { brand: 'Lamborghini', query: 'lamborghini,car', count: 3 }
];

// We will use loremflickr which provides redirects to random images from flickr
const downloadImage = (url, dest) => {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (response) => {
      // Handle redirects
      if (response.statusCode === 301 || response.statusCode === 302) {
        return downloadImage(response.headers.location, dest).then(resolve).catch(reject);
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve();
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
};

async function downloadAll() {
  console.log('Starting image downloads...');
  let i = 1;
  for (const car of cars) {
    for (let j = 1; j <= car.count; j++) {
      const fileName = `${car.brand.toLowerCase()}${j}.jpg`;
      const dest = path.join(uploadDir, fileName);
      // Using loremflickr to get actual photos
      const url = `https://loremflickr.com/800/600/${car.query}?lock=${i}`;
      console.log(`Downloading ${fileName}...`);
      try {
        await downloadImage(url, dest);
        console.log(`Saved ${fileName}`);
      } catch (err) {
        console.error(`Error downloading ${fileName}:`, err);
      }
      i++;
    }
  }
  console.log('All downloads completed.');
}

downloadAll();
