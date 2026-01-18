
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuration de sécurité
app.use(cors());
app.use(express.json({ limit: '20mb' })); // Limite augmentée pour les photos HD

// Initialisation de l'IA côté serveur (sécurisé)
// Note: Dans cet environnement, process.env.API_KEY est injecté automatiquement.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

app.post('/api/process-photo', async (req, res) => {
  try {
    const { image, prompt, format } = req.body;

    if (!image) {
      return res.status(400).json({ error: "Image manquante" });
    }

    // Extraction des données base64
    const base64Data = image.split(',')[1] || image;
    const mimeType = image.match(/^data:([^;]+);base64,/)?. [1] || 'image/png';

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: format || "1:1"
        }
      }
    });

    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          return res.json({ 
            success: true, 
            imageUrl: `data:image/png;base64,${part.inlineData.data}` 
          });
        }
      }
    }

    throw new Error("Aucune image n'a été générée par l'IA.");

  } catch (error) {
    console.error("Erreur Serveur MNDesign:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Erreur lors du traitement de l'image" 
    });
  }
});

app.listen(PORT, () => {
  console.log(`Serveur MNDesign démarré sur le port ${PORT}`);
});
