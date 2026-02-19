import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = process.env.AUTODEV_API_KEY;

if (!API_KEY) {
  console.error("❌ Missing AUTODEV_API_KEY in server/.env");
}

// Helper function for Auto.dev headers
function autodevHeaders() {
  return { "Content-Type": "application/json" };
}



// Health check route
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

// Proxy route for listings
app.get("/api/listings", async (req, res) => {
  try {
const url = new URL("https://api.auto.dev/listings");
url.searchParams.set("limit", req.query.limit ?? "12");
url.searchParams.set("page", req.query.page ?? "1");
url.searchParams.set("apiKey", API_KEY);


const response = await fetch(url.toString(), { headers: autodevHeaders() });


    const data = await response.json();
    res.status(response.status).json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Proxy error (listings)" });
  }
});

// Proxy route for photos by VIN
app.get("/api/photos/:vin", async (req, res) => {
  try {
    const vin = req.params.vin;
    const url = new URL(`https://api.auto.dev/photos/${encodeURIComponent(vin)}`);
    url.searchParams.set("apiKey", API_KEY);


    const response = await fetch(url.toString(), {
  headers: autodevHeaders()
});


    const data = await response.json();
    res.status(response.status).json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Proxy error (photos)" });
  }
});

// Start server
app.listen(3000, () => {
  console.log("✅ Proxy server running at http://localhost:3000");
});
