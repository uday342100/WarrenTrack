require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");

const os = require("os");

const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

function getLocalIp() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return "localhost";
}

// Connect to MongoDB and start HTTP Server
connectDB().then(() => {
  app.listen(PORT, HOST, () => {
    const localIp = getLocalIp();
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Network: http://${localIp}:${PORT}`);
  });
});


