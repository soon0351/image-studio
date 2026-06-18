import express from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  app.post('/api/prompt', async (req, res) => {
    try {
      const { idea } = req.body;
      if (!idea) {
        return res.status(400).json({ error: 'idea is required' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: `Translate and expand the following Korean idea into a detailed, visually descriptive English prompt suitable for an AI image generator like Imagen 3. Focus on lighting, composition, style, and atmosphere. Output ONLY the English prompt, no extra text.\n\nIdea: ${idea}`,
      });

      res.json({ prompt: response.text?.trim() });
    } catch (error: any) {
      console.error('Prompt generation error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate prompt' });
    }
  });

  app.post('/api/generate', async (req, res) => {
    try {
      const { prompt, images, feature, targetAge, aspectRatio, generateCount } = req.body;
      
      if (!prompt && (!images || images.length === 0)) {
         return res.status(400).json({ error: 'Prompt or image is required' });
      }

      let finalPrompt = prompt || '';

      // If user uploaded images, we pass them directly for editing/synthesis
      const parts: any[] = [];
      if (images && images.length > 0) {
        for (const imgUrl of images) {
          const base64Data = imgUrl.split(',')[1];
          const mimeType = imgUrl.split(';')[0].split(':')[1];
          parts.push({
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          });
        }
      }

      // Synthesize the prompt based on feature
      let featureInstruction = '';
      switch(feature) {
        case 'restore': featureInstruction = 'A highly detailed, ultra-sharp, 8k resolution, perfectly restored version of the subject, removing all noise, damage, and blurring. Vibrant colors if originally black and white.'; break;
        case 'remove_bg': featureInstruction = 'The exact subject isolated on a clean, solid white background. No original background elements.'; break;
        case 'poster': featureInstruction = 'A cinematic, highly stylish poster rendering based on the subject, dramatic lighting, high contrast, professional typography space.'; break;
        case 'passport': featureInstruction = 'A formal passport photo of the subject facing forward, neutral expression, centered, excellent evenly lit studio lighting, solid white background.'; break;
        case 'retouch': featureInstruction = 'A professional beauty retouch of the subject. Flawless skin, natural skin texture preserved, enhanced eyes, perfect studio portrait lighting.'; break;
        case 'style': featureInstruction = 'Transform the subject into a stunning digital art illustration, maintaining the exact core subject but completely changing the artistic style.'; break;
        case 'age': featureInstruction = `The same subject depicted realistically at exactly ${targetAge || 30} years old. Maintain bone structure and identity but adjust skin, hair, and features appropriate for age ${targetAge || 30}.`; break;
        case 'generate':
        default: featureInstruction = 'A coherent, naturally blended scene incorporating the subject elements.'; break;
      }

      finalPrompt = `User Request: ${finalPrompt}\n\nTransformation Requirement: ${featureInstruction}\n\nGenerate a highly detailed photographic quality image following these precise instructions, ensuring the original subject's identity and core features are preserved.`;
      
      parts.push({ text: finalPrompt });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image',
        contents: {
          parts: parts
        },
        config: {
          candidateCount: Math.min(Math.max(1, generateCount || 1), 4),
          imageConfig: {
            aspectRatio: aspectRatio || '1:1'
          }
        }
      });

      const generatedImageUrls: string[] = [];
      if (response.candidates) {
        for (const candidate of response.candidates) {
          if (candidate.content && candidate.content.parts) {
            for (const part of candidate.content.parts) {
              if (part.inlineData) {
                  generatedImageUrls.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
              }
            }
          }
        }
      }

      res.json({ images: generatedImageUrls });
    } catch (error: any) {
      console.error('Image generation error:', error);
      res.status(500).json({ error: error.message || 'Failed to generate image' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
