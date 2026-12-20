const fs = require('fs');
const pdf = require('pdf-parse');

async function test() {
  const filePath = 'C:\\Users\\Nikita Tayade\\Downloads\\EJ1172284.pdf';
  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
    return;
  }
  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);
  console.log('--- RAW TEXT ---');
  console.log(data.text.substring(0, 3000));
}

test();
