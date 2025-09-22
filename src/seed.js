import "dotenv/config";
import fs from "fs";
import csv from "csv-parser";
import { Index } from "@upstash/vector";

const index = new Index({
  url: process.env.VECTOR_URL,
  token: process.env.VECTOR_TOKEN,
});

const parseCSV = async (filePath) => {
  return new Promise((resolve, reject) => {
    const rows = [];

    fs.createReadStream(filePath)
      .pipe(csv({ headers: ["text"], separator: "," }))
      .on("data", (row) => {
        rows.push(row);
      })
      .on("error", (error) => {
        reject(error);
      })
      .on("end", () => {
        resolve(rows);
      });
  });
};

const STEP = 30;
const seed = async () => {
  const data = await parseCSV("training_dataset.csv");

  for (let i = 0; i < data.length; i += STEP) {
    const chunk = data.slice(i, i + STEP);

    const formatted = chunk.map((row, index) => ({
      data: row.text,
      id: i + index,
      metadata: { text: row.text },
    }));

    await index.upsert(formatted);
  }
};

seed();
