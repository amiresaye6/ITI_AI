const fs = require('fs');
const path = require('path');
const { MemoryVectorStore } = require('langchain/vectorstores/memory');
const { OpenAIEmbeddings, ChatOpenAI } = require('@langchain/openai');
const { GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI } = require('@langchain/google-genai');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { TextLoader } = require('langchain/document_loaders/fs/text');
// const { PDFLoader } = require('@langchain/community/document_loaders/fs/pdf');
const { createRetrievalChain } = require('langchain/chains/retrieval');
const { createStuffDocumentsChain } = require('langchain/chains/combine_documents');
const { ChatPromptTemplate } = require('@langchain/core/prompts');

const vectorStoresCache = {};

function getLLM(provider, apiKey) {
  if (provider === 'openai') {
    return new ChatOpenAI({ openAIApiKey: apiKey, modelName: 'gpt-3.5-turbo' });
  } else if (provider === 'gemini') {
    return new ChatGoogleGenerativeAI({ apiKey: apiKey, modelName: 'gemini-2.5-flash-lite' });
  }
  throw new Error('Unsupported provider');
}

function getEmbeddings(provider, apiKey) {
  if (provider === 'openai') {
    return new OpenAIEmbeddings({ openAIApiKey: apiKey });
  } else if (provider === 'gemini') {
    return new GoogleGenerativeAIEmbeddings({ apiKey: apiKey, modelName: 'gemini-embedding-001' });
  }
  throw new Error('Unsupported provider');
}

async function processDocument(filePath, provider, apiKey, chunkSize, chunkOverlap, vectorStorePath) {
  const ext = path.extname(filePath).toLowerCase();
  let loader;
  if (ext === '.pdf') {
    // loader = new PDFLoader(filePath);
    loader = new TextLoader(filePath);
  } else if (ext === '.txt') {
    loader = new TextLoader(filePath);
  } else {
    throw new Error('Unsupported file type');
  }

  const docs = await loader.load();
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: Number(chunkSize),
    chunkOverlap: Number(chunkOverlap),
  });
  
  const splitDocs = await splitter.splitDocuments(docs);
    // log debugger
  console.log("splitted docs are ", splitDocs);
  

  const embeddings = getEmbeddings(provider, apiKey);
  
    // log debugger
  console.log("embeddings is ", embeddings);
  


  const vectorStore = await MemoryVectorStore.fromDocuments(splitDocs, embeddings);
  
  fs.writeFileSync(vectorStorePath, JSON.stringify(vectorStore.memoryVectors));
  vectorStoresCache[vectorStorePath] = vectorStore;
  
  return true;
}

async function getVectorStore(vectorStorePath, provider, apiKey) {
  if (vectorStoresCache[vectorStorePath]) {
    return vectorStoresCache[vectorStorePath];
  }
  
  if (!fs.existsSync(vectorStorePath)) {
    throw new Error('Vector store not found');
  }
  
  const memoryVectors = JSON.parse(fs.readFileSync(vectorStorePath, 'utf8'));
  const embeddings = getEmbeddings(provider, apiKey);
  const vectorStore = new MemoryVectorStore(embeddings);
  vectorStore.memoryVectors = memoryVectors;
  
  vectorStoresCache[vectorStorePath] = vectorStore;
  return vectorStore;
}

async function addDocumentToStore(filePath, provider, apiKey, chunkSize, chunkOverlap, vectorStorePath) {
  const ext = path.extname(filePath).toLowerCase();
  let loader;
  if (ext === '.pdf') {
    // loader = new PDFLoader(filePath);
    loader = new TextLoader(filePath);
  } else if (ext === '.txt') {
    loader = new TextLoader(filePath);
  } else {
    throw new Error('Unsupported file type');
  }
  
  const docs = await loader.load();
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: Number(chunkSize),
    chunkOverlap: Number(chunkOverlap),
  });
  const splitDocs = await splitter.splitDocuments(docs);
  
  const vectorStore = await getVectorStore(vectorStorePath, provider, apiKey);
  await vectorStore.addDocuments(splitDocs);
  
  fs.writeFileSync(vectorStorePath, JSON.stringify(vectorStore.memoryVectors));
}

async function generateAnswer(question, vectorStorePath, provider, apiKey) {
  const vectorStore = await getVectorStore(vectorStorePath, provider, apiKey);
  const llm = getLLM(provider, apiKey);
  
  const prompt = ChatPromptTemplate.fromTemplate(`
    Answer the following question based only on the provided context:
    <context>
    {context}
    </context>
    Question: {input}
  `);
  
  // log debugger
  console.log("prompt is ", prompt);
  

  const documentChain = await createStuffDocumentsChain({
    llm,
    prompt,
  });
  
  const retriever = vectorStore.asRetriever();
  const retrievalChain = await createRetrievalChain({
    combineDocsChain: documentChain,
    retriever,
  });
  
  const result = await retrievalChain.invoke({ input: question });
  return result.answer;
}

module.exports = {
  processDocument,
  getVectorStore,
  generateAnswer,
  addDocumentToStore
};
