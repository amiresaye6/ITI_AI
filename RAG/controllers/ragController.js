const RagModel = require('../models/RagModel');
const langchainService = require('../services/langchainService');
const path = require('path');
const fs = require('fs');

exports.createRagModel = async (req, res) => {
  try {
    const { name, description, provider, apiKey, chunkSize, chunkOverlap } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).send('Dataset file is required.');
    }

    const vectorStorePath = path.join(__dirname, `../public/uploads/vectorstore_${Date.now()}.json`);

    await langchainService.processDocument(
      file.path,
      provider,
      apiKey,
      chunkSize || 1000,
      chunkOverlap || 200,
      vectorStorePath
    );

    const ragModel = new RagModel({
      name,
      description,
      provider,
      apiKey,
      chunkSize: chunkSize || 1000,
      chunkOverlap: chunkOverlap || 200,
      vectorStorePath
    });

    await ragModel.save();

    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error creating RAG Model: ' + error.message);
  }
};

exports.editRagModel = async (req, res) => {
  try {
    const ragModel = await RagModel.findById(req.params.id);
    if (!ragModel) {
      return res.status(404).send('Model not found');
    }
    const models = await RagModel.find().sort({ createdAt: -1 });
    res.render('edit', { models, currentModel: ragModel, currentModelId: ragModel._id });
  } catch (error) {
    console.error(error);
    res.status(500).send('Error fetching model');
  }
};

exports.updateRagModel = async (req, res) => {
  try {
    const ragModel = await RagModel.findById(req.params.id);
    if (!ragModel) return res.status(404).send('Model not found');

    const { description, chunkSize, chunkOverlap } = req.body;
    const file = req.file;

    if (file) {
      await langchainService.addDocumentToStore(
        file.path,
        ragModel.provider,
        ragModel.apiKey,
        chunkSize || ragModel.chunkSize,
        chunkOverlap || ragModel.chunkOverlap,
        ragModel.vectorStorePath
      );
    }

    ragModel.description = description;
    if (chunkSize) ragModel.chunkSize = chunkSize;
    if (chunkOverlap) ragModel.chunkOverlap = chunkOverlap;

    await ragModel.save();
    res.redirect(`/rag/${ragModel._id}/edit`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Error updating model: ' + error.message);
  }
};

exports.deleteRagModel = async (req, res) => {
  try {
    const ragModel = await RagModel.findById(req.params.id);
    if (!ragModel) return res.status(404).send('Model not found');

    if (fs.existsSync(ragModel.vectorStorePath)) {
      fs.unlinkSync(ragModel.vectorStorePath);
    }
    await RagModel.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (error) {
    console.error(error);
    res.status(500).send('Error deleting model');
  }
};
