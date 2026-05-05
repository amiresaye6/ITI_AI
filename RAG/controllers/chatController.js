const RagModel = require('../models/RagModel');
const langchainService = require('../services/langchainService');

exports.renderChatPage = async (req, res) => {
  try {
    const ragModel = await RagModel.findById(req.params.id);
    if (!ragModel) return res.status(404).send('Model not found');
    
    const models = await RagModel.find().sort({ createdAt: -1 });
    res.render('chat', { models, currentModel: ragModel, currentModelId: ragModel._id });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server Error');
  }
};

exports.handleChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const ragModel = await RagModel.findById(req.params.id);
    if (!ragModel) return res.status(404).json({ error: 'Model not found' });

    const answer = await langchainService.generateAnswer(
      message,
      ragModel.vectorStorePath,
      ragModel.provider,
      ragModel.apiKey
    );

    res.json({ answer });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate answer: ' + error.message });
  }
};
