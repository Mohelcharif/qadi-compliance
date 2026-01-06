import { Router } from 'express';
import { videosController } from '../controllers/videos.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { uploadVideo } from '../middleware/upload.middleware.js';

const router = Router();

// All video routes require authentication
router.use(requireAuth);

/**
 * @route   GET /api/videos
 * @desc    List all videos with pagination and filters
 * @access  Private
 */
router.get('/', (req, res) => videosController.listVideos(req, res));

/**
 * @route   POST /api/videos
 * @desc    Upload a new video
 * @access  Private
 */
router.post('/', uploadVideo.single('file'), (req, res) =>
  videosController.uploadVideo(req, res)
);

/**
 * @route   GET /api/videos/:id
 * @desc    Get a single video
 * @access  Private
 */
router.get('/:id', (req, res) => videosController.getVideo(req, res));

/**
 * @route   DELETE /api/videos/:id
 * @desc    Delete a video
 * @access  Private
 */
router.delete('/:id', (req, res) => videosController.deleteVideo(req, res));

/**
 * @route   GET /api/videos/:id/analysis
 * @desc    Get analysis results for a video
 * @access  Private
 */
router.get('/:id/analysis', (req, res) => videosController.getAnalysis(req, res));

/**
 * @route   POST /api/videos/:id/analyze
 * @desc    Trigger AI analysis on a video
 * @access  Private
 */
router.post('/:id/analyze', (req, res) =>
  videosController.triggerAnalysis(req, res)
);

/**
 * @route   POST /api/videos/:id/comments
 * @desc    Add a comment to a video
 * @access  Private
 */
router.post('/:id/comments', (req, res) => videosController.addComment(req, res));

export default router;
