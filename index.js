// ------------------------------------------------------------------
// index.js - अंतिम सुरक्षित और डिप्लॉयमेंट रेडी कोड
// ------------------------------------------------------------------
import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

// 💡 Moogold API Key को environment variable से लोड करें
const MOOGOLD_API_KEY = process.env.MOOGOLD_API_KEY;

// 💡 Moogold API का बेस URL को हार्डकोड करें
const MOOGOLD_BASE_URL = "https://www.moogold.com/api/v1"; 

// ----------------------------------------------------------
// 🚀 HEALTH CHECK/ROOT ENDPOINT
// ----------------------------------------------------------
app.get("/", (req, res) => {
  res.send("Moogold Proxy Running ✔. Ready for POST requests."); // 💡 यह Render/Cloud Run पर डिप्लॉयमेंट की पुष्टि करेगा
});

// ----------------------------------------------------------
// 📥 PROXY ENDPOINT (SECURE)
// ----------------------------------------------------------
app.post("/moogold/recharge", async (req, res) => { 
  try {
    // Cloud Function केवल एंडपॉइंट (जैसे /detect या /create) और Payload भेजेगा
    const { endpoint, payload } = req.body; 

    if (!endpoint || !payload) {
        return res.status(400).json({ error: "Missing endpoint or payload" });
    }

    // Moogold API को पूरा URL बनाने के लिए BASE_URL का उपयोग करें
    const fullUrl = `${MOOGOLD_BASE_URL}${endpoint}`;

    const response = await fetch(fullUrl, {
      method: "POST",
      headers: { 
          "Content-Type": "application/json", 
          "Authorization": `Bearer ${MOOGOLD_API_KEY}` // API कुंजी भेजना आवश्यक है
      },
      body: JSON.stringify(payload)
    });

    // API से प्राप्त स्टेटस कोड और डेटा क्लाइंट को वापस भेजें
    const data = await response.json(); 
    res.status(response.status).json(data); 

  } catch (err) {
    // लॉगिंग के लिए उपयोगी, लेकिन क्लाइंट को सामान्य त्रुटि दें
    console.error("Proxy failed:", err.message);
    res.status(500).json({ error: "Internal Proxy Error" });
  }
});

// PORT (Render/Cloud Run environment)
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));