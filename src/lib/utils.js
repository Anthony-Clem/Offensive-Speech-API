import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

export const splitTextIntoWords = (text) => {
  return text.split(/\s/);
};

const semanticSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 25,
  separators: [" "],
  chunkOverlap: 8,
});

export const splitTextIntoSemantics = async (text) => {
  if (text.split(/\s/).length === 1) return [];
  const documents = await semanticSplitter.createDocuments([text]);
  const chunks = documents.map((chunk) => chunk.pageContent);
  return chunks;
};
