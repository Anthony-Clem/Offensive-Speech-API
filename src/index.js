import "dotenv/config";
import cors from "cors";
import express from "express";
import { Index } from "@upstash/vector";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

const app = express();
const PORT = process.env.PORT || 8000;
const WHITELIST = [
  "damn",
  "hell",
  "crap",
  "bloody",
  "arse",
  "bastard",
  "bugger",
  "heck",
  "shoot",
  "darn",
  "swear",
];
const semanticSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 25,
  separators: [" "],
  chunkOverlap: 8,
});
const THRESHOLD = 0.95;

app.use(express.json());
app.use(cors());

app.post("/", async (req, res) => {
  if (!req.is("application/json")) {
    return res.status(406).json({ message: "JSON body expected" });
  }

  try {
    const index = new Index({
      url: process.env.VECTOR_URL,
      token: process.env.VECTOR_TOKEN,
      cache: false,
    });

    const body = req.body;
    let { message } = body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    if (message.length > 1000) {
      return res.status(413).json({ message: "Message cannot be larger than 1000 characters" });
    }

    message = message
      .split(/\s/)
      .filter((word) => !WHITELIST.includes(word.toLowerCase()))
      .join(" ");

    const [semanticChunks, wordChunks] = await Promise.all([
      splitTextIntoSemantics(message),
      splitTextIntoWords(message),
    ]);

    const flaggedFor = new Set();
    const vectorRes = await Promise.all([
      ...wordChunks.map(async (wordChunk) => {
        const [vector] = await index.query({
          topK: 1,
          data: wordChunk,
          includeMetadata: true,
        });

        if (vector && vector.score > 0.95) {
          flaggedFor.add({
            text: vector.metadata.text,
            score: vector.score,
          });
        }

        return { score: 0 };
      }),
      ...semanticChunks.map(async (semanticChunk) => {
        const [vector] = await index.query({
          topK: 1,
          data: semanticChunk,
          includeMetadata: true,
        });

        if (vector && vector.score > THRESHOLD) {
          flaggedFor.add({
            text: vector.metadata.text,
            score: vector.score,
          });
        }

        return vector;
      }),
    ]);

    if (flaggedFor.size > 0) {
      const sorted = Array.from(flaggedFor).sort((a, b) => (a.score > b.score ? -1 : 1));

      return res.status(200).json({
        isOffensiveSpeech: true,
        score: sorted[0].score,
        flaggedFor: sorted[0].text,
      });
    } else {
      const mostProfaneChunk = vectorRes.sort((a, b) => (a.score > b.score ? -1 : 1))[0];

      return res.status(200).json({
        isOffensizeSpeech: false,
        score: mostProfaneChunk.score,
      });
    }
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
});

const splitTextIntoWords = (text) => {
  return text.split(/\s/);
};

const splitTextIntoSemantics = async (text) => {
  if (text.split(/\s/).length === 1) return [];
  const documents = await semanticSplitter.createDocuments([text]);
  const chunks = documents.map((chunk) => chunk.pageContent);
  return chunks;
};

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
