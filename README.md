# 🤖 ITI Generative AI Course Projects

Welcome to the central repository for my Generative AI course projects at the Information Technology Institute (ITI). This repository contains comprehensive, end-to-end applications demonstrating practical use cases of AI, including Model Fine-tuning, Retrieval-Augmented Generation (RAG), and Business Process Automation using n8n.

Built and maintained by **Amir Alsayed** — Full-Stack Software Engineer. I designed and built these projects from end-to-end, covering everything from the frontend UI/UX to the backend architecture and AI integration.

---

## 🚀 Projects Overview

### 1. Fine-Tuning CLI Tool (`/finetunning`)
A dedicated Node.js Command Line Interface (CLI) designed to streamline the OpenAI model fine-tuning process.

* **Key Features:** Upload `.jsonl` datasets, initialize fine-tuning jobs (e.g., GPT-4 series), track job status in real-time, maintain local records of custom models, and interactively chat with fine-tuned models directly from the terminal.
* **Tech Stack:** Node.js, `openai` SDK, `dotenv`.
* **Usage:**
    ```bash
    node script.js tune <filename.jsonl>
    node script.js list
    node script.js chat <model_id> "<question>"
    ```

![Fine Tuning Interface](media/fineTunning.png)

### 2. RAG Master Platform (`/RAG`)
A robust, full-stack web application that allows users to build, configure, and manage custom Retrieval-Augmented Generation (RAG) agents dynamically.

* **Key Features:**
    * **Multi-Provider Support:** Seamlessly switch between OpenAI (ChatGPT) and Google (Gemini) models.
    * **Knowledge Base Management:** Upload `.txt` or `.pdf` files to expand the agent's contextual knowledge base.
    * **Vectorization Control:** Fine-tune `Chunk Size` and `Chunk Overlap` for optimal document splitting and retrieval accuracy.
    * **Modern UI:** A sleek, glassmorphism-inspired chat interface featuring real-time responses, typing indicators, and markdown formatting.
* **Tech Stack:** Node.js, Express, EJS, TailwindCSS, LangChain (`@langchain/openai`, `@langchain/google-genai`), Mongoose, Multer.
* **Platform Views:**
    * *Create Agent:* Set up your bot, define API keys, and upload initial datasets.
    * *Settings:* Dynamically update knowledge bases and re-vectorize data on the fly.
    * *Chat Interface:* Interact with your document-grounded AI agent.

![RAG Create Model](media/rag_create.png)
![RAG Settings & Update](media/rag_update.png)
![RAG Chat Interface](media/rag_chat.png)

### 3. Automated SEO Product Enhancer (n8n Workflows)
An advanced business process automation designed to enhance and translate product data for e-commerce platforms using AI.

* **Workflow Architecture:**
    * **Webhook Trigger:** Accepts a JSON array of raw product details (IDs, titles, descriptions).
    * **AI Processing Sub-Workflow:** Utilizes LangChain logic and OpenAI Chat Models to optimize product descriptions for SEO and translate content across multiple languages.
    * **Data Handling:** Iterates through items, compiles enhanced data, and converts the output to a structured CSV format.
    * **Integrations:** Automatically sends status notifications via Telegram and uploads the finalized CSV directly to Google Drive.

* **Screenshots:**
    * **Main Automation Flow:**
        ![SEO Workflow](media/n8n_seo_workflow.png)
    * **LLM Processing Sub-Workflow:**
        ![SEO Sub-Workflow](media/Screenshot 2026-06-10 212942.png)
    * **Webhook Testing (Postman/Insomnia):**
        ![Webhook Test](media/webhookTest.png)
    * **n8n Dashboard:**
        ![Workflows Overview](media/workflows.png)

---

## 🛠️ Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/amiresaye6/ITI_AI
   ```

2. **Install dependencies:**
   Navigate to the specific project folder to install necessary packages.
   ```bash
   cd RAG  # or cd finetunning
   npm install
   ```

3. **Environment Configuration:**
   Create a `.env` file in the respective project directories and configure your API keys:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   GOOGLE_API_KEY=your_google_api_key_here
   ```

4. **Run the Application:**
   * For RAG: `npm start` (or your defined start script in `package.json`).
   * For Fine-Tuning: Run the CLI commands via `node script.js`.