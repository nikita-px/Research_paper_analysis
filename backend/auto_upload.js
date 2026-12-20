const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');
const jwt = require('jsonwebtoken');
require('dotenv').config();

async function autoUpload() {
  try {
    const filePath = 'C:\\Users\\Nikita Tayade\\Downloads\\EJ1172284.pdf';
    
    if (!fs.existsSync(filePath)) {
      console.error('File not found:', filePath);
      process.exit(1);
    }

    // Generate a token for the REAL user ID
    const token = jwt.sign({ id: '69fe2a56ae83b98a6ff6b2af' }, process.env.JWT_SECRET || 'supersecretjwtkey_replace_me');

    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), 'rp1.pdf');
    form.append('summaryLength', '500');

    console.log('Uploading rp1.pdf to backend...');
    
    const response = await axios.post('http://localhost:5000/api/upload', form, {
      headers: {
        ...form.getHeaders(),
        'x-auth-token': token
      }
    });

    console.log('✅ Upload successful!');
    console.log('Document ID:', response.data.document._id);
    console.log('Abstract:', response.data.document.insights.abstract);
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Upload failed:', err.response ? err.response.data : err.message);
    process.exit(1);
  }
}

autoUpload();
