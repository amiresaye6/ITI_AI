const mongoose = require('mongoose');

const RagModelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  provider: {
    type: String,
    required: true,
    enum: ['openai', 'gemini'],
  },
  apiKey: {
    type: String,
    required: true,
  },
  chunkSize: {
    type: Number,
    default: 1000,
  },
  chunkOverlap: {
    type: Number,
    default: 200,
  },
  vectorStorePath: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('RagModel', RagModelSchema);
