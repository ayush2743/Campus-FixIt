const fs = require('fs');
const path = require('path');

const getImageUrl = (req, file) => {
  if (!file) return null;
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return `${baseUrl}/uploads/${file.filename}`;
};

const deleteImage = (imageUrl) => {
  if (!imageUrl) return;
  
  try {
    const filename = path.basename(imageUrl);
    const filePath = path.join(__dirname, '../uploads', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error('Error deleting image:', error);
  }
};

module.exports = {
  getImageUrl,
  deleteImage
};
