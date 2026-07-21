import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware for parsing JSON
app.use(express.json());

// Lazy-initialized Gemini client with error handling
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint for the Oracle of Delphi
app.post("/api/oracle", async (req, res) => {
  try {
    const { godName, godTitle, userAnswersSummary } = req.body;

    if (!godName) {
      return res.status(400).json({ error: "God name is required" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `Είσαι η Πυθία, η πανίσχυρη και μυστηριώδης ιέρεια του Μαντείου των Δελφών στην Αρχαία Ελλάδα. 
Μιλάς με επικό, επιβλητικό, ποιητικό, λυρικό και βαθιά μυσταγωγικό ύφος στα Ελληνικά. 
Η αποστολή σου είναι να δώσεις έναν επίσημο χρησμό σε έναν θνητό που μόλις ανακάλυψε ότι συνδέεται πνευματικά με τον/την θεό/θεά: ${godName} (${godTitle}).

Θα επιστρέψεις ένα αντικείμενο JSON με τα εξής τρία πεδία στα Ελληνικά:
1. "prophecy": Ένας ποιητικός, επικός χρησμός σε 4 έμμετρους ή λυρικούς στίχους που μιλούν για το πεπρωμένο του θνητού (σε στυλ αρχαίου χρησμού, γεμάτος μυστήριο).
2. "divineBlessing": Μια περιγραφή της θεϊκής ευλογίας που φέρει ο θνητός, αναλύοντας τις κρυφές του δυνάμεις (σοφία, δύναμη, ανεξαρτησία κλπ.) με βάση τα χαρακτηριστικά του θεού και τις επιλογές του: "${userAnswersSummary}".
3. "modernPath": Πρακτικές, εμπνευσμένες συμβουλές για το πώς αυτός ο θνητός μπορεί να διοχετεύσει την ενέργεια του/της ${godName} στην καθημερινή του ζωή στον 21ο αιώνα (π.χ. στην καριέρα, τις σχέσεις, την προσωπική του ανάπτυξη).`;

    const prompt = `Δώσε τον επίσημο χρησμό του Μαντείου των Δελφών για τον θνητό που συνδέεται με τον/την ${godName}. 
Τα χαρακτηριστικά και οι επιλογές του θνητού συνοψίζονται ως εξής: "${userAnswersSummary}".`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prophecy: {
              type: Type.STRING,
              description: "Ένας επικός και ποιητικός χρησμός σε 4 στίχους στα Ελληνικά.",
            },
            divineBlessing: {
              type: Type.STRING,
              description: "Η θεϊκή ευλογία και οι εσωτερικές δυνάμεις του θνητού στα Ελληνικά.",
            },
            modernPath: {
              type: Type.STRING,
              description: "Συμβουλές για τη σύγχρονη ζωή στον 21ο αιώνα στα Ελληνικά.",
            },
          },
          required: ["prophecy", "divineBlessing", "modernPath"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const oracleResult = JSON.parse(text);
    return res.json(oracleResult);
  } catch (error: any) {
    console.error("Error in Oracle API:", error);
    return res.status(500).json({
      error: error.message || "Απέτυχε η σύνδεση με το Μαντείο των Δελφών. Οι θεοί είναι θυμωμένοι...",
    });
  }
});

// API endpoint for Daily Myth
app.get("/api/daily-myth", async (req, res) => {
  try {
    const ai = getGeminiClient();

    const systemInstruction = `Είσαι ένας σοφός ιστορικός και μυθογράφος της Αρχαίας Ελλάδας. 
Η αποστολή σου είναι να μοιραστείς ένα τυχαίο, εξαιρετικά ενδιαφέρον, συναρπαστικό και μερικές φορές λιγότερο γνωστό γεγονός ή μύθο από την ελληνική μυθολογία.
Η γλώσσα σου πρέπει να είναι επίσημη, αφηγηματική και μαγευτική (στα Ελληνικά).

Θα επιστρέψεις ένα αντικείμενο JSON με τα εξής τέσσερα πεδία στα Ελληνικά:
1. "title": Ένας συναρπαστικός τίτλος για τον μύθο ή το γεγονός (π.χ., "Το Κουτί της Πανδώρας", "Η Τιμωρία του Σίσυφου").
2. "fact": Η εξιστόρηση του γεγονότος/μύθου. Πρέπει να είναι λεπτομερής αλλά περιεκτική (περίπου 3-4 προτάσεις), γραμμένη με τρόπο που να καθηλώνει τον αναγνώστη.
3. "deityAssociation": Το όνομα του θεού, της θεότητας ή του μυθολογικού όντος που σχετίζεται άμεσα με αυτόν τον μύθο (π.χ., "Ερμής", "Προμηθέας", "Χάος").
4. "moralOrInsight": Ένα σύντομο φιλοσοφικό δίδαγμα ή μια σύγχρονη ερμηνεία του μύθου (1-2 προτάσεις).`;

    const prompt = `Παρήγαγε ένα τυχαίο, ενδιαφέρον και μοναδικό μύθο ή γεγονός από την Ελληνική Μυθολογία. 
Βεβαιώσου ότι κάθε φορά επιλέγεις έναν διαφορετικό μύθο από ένα ευρύ φάσμα θεμάτων (θεοί του Ολύμπου, Τιτάνες, άθλοι ηρώων, μυθολογικά πλάσματα, κοσμογονία κλπ.).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Ο τίτλος του μύθου στα Ελληνικά.",
            },
            fact: {
              type: Type.STRING,
              description: "Η συναρπαστική εξιστόρηση του μύθου στα Ελληνικά.",
            },
            deityAssociation: {
              type: Type.STRING,
              description: "Ο σχετιζόμενος θεός/θεά ή ήρωας.",
            },
            moralOrInsight: {
              type: Type.STRING,
              description: "Το φιλοσοφικό δίδαγμα ή ερμηνεία του μύθου στα Ελληνικά.",
            },
          },
          required: ["title", "fact", "deityAssociation", "moralOrInsight"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const mythResult = JSON.parse(text);
    return res.json(mythResult);
  } catch (error: any) {
    console.error("Error in Daily Myth API:", error);
    return res.status(500).json({
      error: error.message || "Απέτυχε η άντληση του μύθου. Οι Μούσες σιωπούν...",
    });
  }
});

// Configure Vite or production static file serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer();
