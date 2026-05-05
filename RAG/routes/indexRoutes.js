const express = require('express');
const router = express.Router();
const RagModel = require('../models/RagModel');

router.get('/', async (req, res) => {
  try {
    const models = await RagModel.find().sort({ createdAt: -1 });
    res.render('home', { models, currentModelId: null });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
