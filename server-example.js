import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/api/chat', async (req, res) => {
  try {
    const message = String(req.body?.message || '').trim();
    if (!message) {
      return res.status(400).json({ reply: 'Message vide.' });
    }

    const response = await client.responses.create({
      model: 'gpt-5.3-chat-latest',
      input: [
        {
          role: 'system',
          content: 'Tu es JARVIS, assistant clair, élégant, professionnel et utile pour un professeur français.'
        },
        {
          role: 'user',
          content: message
        }
      ]
    });

    const reply = response.output_text || 'Aucune réponse générée.';
    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ reply: 'Erreur serveur lors de l’appel à OpenAI.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`JARVIS backend running on http://localhost:${PORT}`);
});
