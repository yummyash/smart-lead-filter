const express = require('express');
const router = express.Router();
const { scrapeAndSave, getLeads, deleteLead } = require('../controllers/leadController');

router.post('/scrape', scrapeAndSave);
router.get('/', getLeads);
router.delete('/:id', deleteLead);

module.exports = router;
