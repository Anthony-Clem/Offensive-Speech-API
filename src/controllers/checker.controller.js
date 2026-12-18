import { Index } from "@upstash/vector";
import { WHITELIST } from "../lib/constants.js";
import { splitTextIntoSemantics, splitTextIntoWords } from "../lib/utils.js";

const THRESHOLD = 0.88;
const index = new Index({
  url: process.env.VECTOR_URL,
  token: process.env.VECTOR_TOKEN,
  cache: false,
});

export const checkerController = async (req, res) => {
  if (!req.is("application/json")) {
    return res.status(406).json({ message: "JSON body expected" });
  }

  try {
    const body = req.body;
    let { message } = body;

    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }

    if (message.length > 1000) {
      return res.status(413).json({ message: "Message cannot be larger than 1000 characters" });
    }

    message = message
      .toLowerCase()
      .split(/\s/)
      .filter((word) => !WHITELIST.includes(word))
      .join(" ");

    const [semanticChunks, wordChunks] = await Promise.all([
      splitTextIntoSemantics(message),
      splitTextIntoWords(message),
    ]);

    const flaggedFor = [];
    const vectorRes = await Promise.all(
      [...wordChunks, ...semanticChunks].map(async (chunk) => {
        const [vector] = await index.query({
          topK: 1,
          data: chunk,
          includeMetadata: true,
        });

        if (vector && vector.score > THRESHOLD) {
          flaggedFor.push({
            text: vector.metadata.text,
            score: vector.score,
          });
        }

        return vector ?? { score: 0 };
      }),
    );

    if (flaggedFor.length > 0) {
      const sorted = flaggedFor.sort((a, b) => b.score - a.score);

      return res.status(200).json({
        isOffensiveSpeech: true,
        score: sorted[0].score,
        flaggedFor: sorted[0].text,
      });
    } else {
      const mostProfaneChunk = vectorRes.sort((a, b) => b.score - a.score)[0];

      return res.status(200).json({
        isOffensiveSpeech: false,
        score: mostProfaneChunk.score,
      });
    }
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};
