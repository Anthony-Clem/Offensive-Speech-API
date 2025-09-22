import fs from "fs";
import profanityList from "@dsojevic/profanity-list";

const data = profanityList.en;

const rows = [];

data.forEach((item) => {
  rows.push(item.id);
  const matches = item.match.split("|").map((m) => m.trim());
  rows.push(...matches);
});

fs.writeFileSync("training_dataset.csv", rows.join("\n"));
console.log("CSV created");
