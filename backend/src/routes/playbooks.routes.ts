import { Router } from 'express';
import { playbooksController } from '../controllers/playbooks.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

// All playbook routes require authentication
router.use(requireAuth);

/**
 * @route   GET /api/playbooks
 * @desc    List all playbooks
 * @access  Private
 */
router.get('/', (req, res) => playbooksController.listPlaybooks(req, res));

/**
 * @route   POST /api/playbooks
 * @desc    Create a new playbook
 * @access  Private (Admin/Reviewer only)
 */
router.post('/', requireRole(['admin', 'reviewer']), (req, res) =>
  playbooksController.createPlaybook(req, res)
);

/**
 * @route   GET /api/playbooks/:id
 * @desc    Get a single playbook
 * @access  Private
 */
router.get('/:id', (req, res) => playbooksController.getPlaybook(req, res));

/**
 * @route   PUT /api/playbooks/:id
 * @desc    Update a playbook
 * @access  Private (Admin/Reviewer only)
 */
router.put('/:id', (req, res) => playbooksController.updatePlaybook(req, res));

/**
 * @route   DELETE /api/playbooks/:id
 * @desc    Delete a playbook
 * @access  Private (Admin only)
 */
router.delete('/:id', (req, res) => playbooksController.deletePlaybook(req, res));

export default router;
