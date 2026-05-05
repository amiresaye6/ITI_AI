const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.get('/:id', chatController.renderChatPage);
router.post('/:id/message', chatController.handleChatMessage);

module.exports = router;
