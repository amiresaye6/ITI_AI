const express = require('express');
const router = express.Router();
const multer = require('multer');
const ragController = require('../controllers/ragController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

router.post('/create', upload.single('dataset'), ragController.createRagModel);
router.get('/:id/edit', ragController.editRagModel);
router.post('/:id/update', upload.single('dataset'), ragController.updateRagModel);
router.post('/:id/delete', ragController.deleteRagModel);

module.exports = router;
