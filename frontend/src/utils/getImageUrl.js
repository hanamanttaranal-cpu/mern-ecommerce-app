const getImageUrl = (image) => {
  if (!image) return '';
  if (image.startsWith('http')) return image;
  return `http://localhost:5000${image}`;
};

export default getImageUrl;