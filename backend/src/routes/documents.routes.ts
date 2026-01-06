import { Router } from 'express';
import { documentsController } from '../controllers/documents.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadDocument } from '../middleware/upload.middleware.js';

const router = Router();

// All document routes require authentication
router.use(requireAuth);

/**
 * @route   GET /api/documents
 * @desc    List all documents with pagination and filters
 * @access  Private
 */
router.get('/', (req, res) => documentsController.listDocuments(req, res));

/**
 * @route   POST /api/documents
 * @desc    Upload a new document
 * @access  Private
 */
router.post('/', uploadDocument.single('file'), (req, res) =>
  documentsController.uploadDocument(req, res)
);

/**
 * @route   GET /api/documents/:id
 * @desc    Get a single document
 * @access  Private
 */
router.get('/:id', (req, res) => documentsController.getDocument(req, res));

/**
 * @route   PUT /api/documents/:id
 * @desc    Update a document
 * @access  Private
 */
router.put('/:id', (req, res) => documentsController.updateDocument(req, res));

/**
 * @route   DELETE /api/documents/:id
 * @desc    Delete a document
 * @access  Private
 */
router.delete('/:id', (req, res) => documentsController.deleteDocument(req, res));

/**
 * @route   POST /api/documents/:id/analyze
 * @desc    Trigger AI analysis on a document
 * @access  Private
 */
router.post('/:id/analyze', (req, res) =>
  documentsController.triggerAnalysis(req, res)
);

/**
 * @route   GET /api/documents/:id/analysis
 * @desc    Get analysis results for a document
 * @access  Private
 */
router.get('/:id/analysis', (req, res) =>
  documentsController.getAnalysis(req, res)
);

/**
 * @route   POST /api/documents/:id/comments
 * @desc    Add a comment to a document
 * @access  Private
 */
router.post('/:id/comments', (req, res) =>
  documentsController.addComment(req, res)
);

export default router;
