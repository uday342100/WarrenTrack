const ImageKit = require("imagekit");

let imagekit = null;

const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

if (
  publicKey &&
  privateKey &&
  urlEndpoint &&
  publicKey !== "your_imagekit_public_key_here"
) {
  imagekit = new ImageKit({
    publicKey,
    privateKey,
    urlEndpoint,
  });
} else {
  console.warn("WARNING: ImageKit credentials are not fully configured in .env. Upload authentication endpoint will use fallback tokens.");
}

module.exports = imagekit;
