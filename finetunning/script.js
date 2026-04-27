import 'dotenv/config';
import fs from 'fs';
import fsPromises from 'fs/promises';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const MODELS_DB_FILE = './models.json';

// ================= State Management =================

async function loadModels() {
  try {
    const data = await fsPromises.readFile(MODELS_DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist or is empty, return an empty array
    return [];
  }
}

async function saveModel(modelId, fileName) {
  const models = await loadModels();
  const newEntry = {
    id: modelId,
    source_file: fileName,
    created_at: new Date().toISOString()
  };
  models.push(newEntry);
  await fsPromises.writeFile(MODELS_DB_FILE, JSON.stringify(models, null, 2));
  console.log(`\nModel saved to ${MODELS_DB_FILE}`);
}

// ================= Core Functions =================

async function handleTune(fileName) {
  if (!fileName) {
    console.error("Error: Please provide a filename. Example: node script.js tune sample.jsonl");
    process.exit(1);
  }

  if (!fs.existsSync(fileName)) {
    console.error(`Error: File '${fileName}' not found.`);
    process.exit(1);
  }

  try {
    console.log(`Uploading file: ${fileName}...`);
    const file = await openai.files.create({
      file: fs.createReadStream(fileName),
      purpose: "fine-tune",
    });
    console.log(`File Uploaded. ID: ${file.id}`);

    console.log("Starting fine-tuning job...");
    const fineTune = await openai.fineTuning.jobs.create({
      training_file: file.id,
      model: "gpt-4.1-nano-2025-04-14"
    });
    console.log(`Job Started. ID: ${fineTune.id}`);

    await trackJobStatus(fineTune.id, fileName);

  } catch (error) {
    console.error("Error during fine-tuning initialization:", error.message);
  }
}

async function trackJobStatus(jobID, fileName) {
  let status = "queued";
  let fineTune;

  console.log("Tracking job status (updates every 30s)...");

  while (status !== "succeeded" && status !== "failed" && status !== "cancelled") {
    await new Promise((resolve) => setTimeout(resolve, 30000));
    fineTune = await openai.fineTuning.jobs.retrieve(jobID);
    status = fineTune.status;
    console.log(`[${new Date().toLocaleTimeString()}] Status: ${status}`);

    if (status === "succeeded") {
      console.log("\nSuccess! Your fine-tuned model name is:", fineTune.fine_tuned_model);
      await saveModel(fineTune.fine_tuned_model, fileName);
    } else if (status === "failed") {
      console.error("\nFine tuning failed. Error Details:", fineTune.error);
    }
  }
}

async function handleList() {
  const models = await loadModels();
  if (models.length === 0) {
    console.log("No fine-tuned models found in local database.");
    return;
  }

  console.log("\n--- Available Fine-Tuned Models ---");
  console.table(models);
}

async function handleChat(modelId, question) {
  if (!modelId || !question) {
    console.error("Error: Please provide both a model ID and a question.");
    console.error("Example: node script.js chat ft:gpt-4o-mini-... \"What happens if I am late?\"");
    process.exit(1);
  }

  try {
    console.log(`\nAsking model [${modelId}]...`);
    const completion = await openai.chat.completions.create({
      messages: [
        {
          role: "developer",
          content: "You are a specialized assistant. You only answer questions related to [iti rules]. If the user asks anything outside of this scope, respond with: I can only answer questions about [iti rules] do not use any outside knowledge. Only use what you have been trained on."
        },
        { role: "user", content: question }
      ],
      model: modelId
    });

    console.log("\nResponse:\n" + completion.choices[0].message.content + "\n");
  } catch (error) {
    console.error("Chat Error:", error.message);
  }
}

// ================= CLI Entry Point =================

const command = process.argv[2];
const arg1 = process.argv[3]; // filename or modelId
const arg2 = process.argv[4]; // question

switch (command) {
  case 'tune':
    handleTune(arg1);
    break;
  case 'list':
    handleList();
    break;
  case 'chat':
    handleChat(arg1, arg2);
    break;
  default:
    console.log(`
Usage:
  node script.js tune <filename.jsonl>
  node script.js list
  node script.js chat <model_id> "<question>"
    `);
    break;
}