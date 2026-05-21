const fs = require('fs');
const path = require('path');

const sourceDir = 'C:\\Users\\nurta\\.gemini\\antigravity\\brain\\6c1b8749-5277-4c42-99f7-13391dad2911';
const destDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const files = fs.readdirSync(sourceDir);
const pngFiles = files.filter(f => f.endsWith('.png'));

pngFiles.forEach(file => {
  const sourcePath = path.join(sourceDir, file);
  const destPath = path.join(destDir, file);
  fs.copyFileSync(sourcePath, destPath);
  console.log(`Copied ${file} to uploads/`);
});
console.log('Done copying AI images.');
