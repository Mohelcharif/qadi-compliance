import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { Playbook } from '../models/Playbook.model.js';
import mongoose from 'mongoose';

export class PlaybooksController {
  /**
   * List all playbooks
   */
  async listPlaybooks(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { isActive, page = 1, limit = 20 } = req.query;

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const skip = (pageNum - 1) * limitNum;

      const query: any = {};
      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      const [playbooks, total] = await Promise.all([
        Playbook.find(query)
          .populate('createdBy', 'name email')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Playbook.countDocuments(query)
      ]);

      res.status(200).json({
        success: true,
        data: {
          playbooks,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum)
          }
        }
      });
    } catch (error) {
      console.error('List playbooks error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to list playbooks'
        }
      });
    }
  }

  /**
   * Create a new playbook
   */
  async createPlaybook(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        name,
        version,
        description,
        rules,
        checkpoints,
        reviewCriteria,
        isActive
      } = req.body;

      // Validate required fields
      if (!name || !description) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Name and description are required'
          }
        });
        return;
      }

      // Check if playbook with same name and version exists
      const existing = await Playbook.findOne({ name, version: version || '1.0' });
      if (existing) {
        res.status(409).json({
          success: false,
          error: {
            code: 'PLAYBOOK_EXISTS',
            message: 'A playbook with this name and version already exists'
          }
        });
        return;
      }

      // Create playbook
      const playbook = await Playbook.create({
        name,
        version: version || '1.0',
        description,
        rules: rules || [],
        checkpoints: checkpoints || [],
        reviewCriteria: reviewCriteria || {
          autoApproveThreshold: 1.5,
          requiresHumanReview: []
        },
        isActive: isActive !== undefined ? isActive : true,
        createdBy: req.user!.userId
      });

      res.status(201).json({
        success: true,
        data: {
          playbook: await playbook.populate('createdBy', 'name email')
        },
        message: 'Playbook created successfully'
      });
    } catch (error) {
      console.error('Create playbook error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to create playbook'
        }
      });
    }
  }

  /**
   * Get a single playbook
   */
  async getPlaybook(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid playbook ID'
          }
        });
        return;
      }

      const playbook = await Playbook.findById(id).populate('createdBy', 'name email');

      if (!playbook) {
        res.status(404).json({
          success: false,
          error: {
            code: 'PLAYBOOK_NOT_FOUND',
            message: 'Playbook not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          playbook
        }
      });
    } catch (error) {
      console.error('Get playbook error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get playbook'
        }
      });
    }
  }

  /**
   * Update a playbook
   */
  async updatePlaybook(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const {
        name,
        version,
        description,
        rules,
        checkpoints,
        reviewCriteria,
        isActive
      } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid playbook ID'
          }
        });
        return;
      }

      const playbook = await Playbook.findById(id);

      if (!playbook) {
        res.status(404).json({
          success: false,
          error: {
            code: 'PLAYBOOK_NOT_FOUND',
            message: 'Playbook not found'
          }
        });
        return;
      }

      // Check for role-based permissions (admin/reviewer only)
      if (req.user!.role !== 'admin' && req.user!.role !== 'reviewer') {
        res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Only admins and reviewers can update playbooks'
          }
        });
        return;
      }

      // Update fields
      if (name) playbook.name = name;
      if (version) playbook.version = version;
      if (description) playbook.description = description;
      if (rules) playbook.rules = rules;
      if (checkpoints) playbook.checkpoints = checkpoints;
      if (reviewCriteria) playbook.reviewCriteria = reviewCriteria;
      if (isActive !== undefined) playbook.isActive = isActive;

      await playbook.save();

      res.status(200).json({
        success: true,
        data: {
          playbook: await playbook.populate('createdBy', 'name email')
        },
        message: 'Playbook updated successfully'
      });
    } catch (error) {
      console.error('Update playbook error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update playbook'
        }
      });
    }
  }

  /**
   * Delete a playbook
   */
  async deletePlaybook(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid playbook ID'
          }
        });
        return;
      }

      // Check for admin role
      if (req.user!.role !== 'admin') {
        res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Only admins can delete playbooks'
          }
        });
        return;
      }

      const playbook = await Playbook.findById(id);

      if (!playbook) {
        res.status(404).json({
          success: false,
          error: {
            code: 'PLAYBOOK_NOT_FOUND',
            message: 'Playbook not found'
          }
        });
        return;
      }

      await playbook.deleteOne();

      res.status(200).json({
        success: true,
        message: 'Playbook deleted successfully'
      });
    } catch (error) {
      console.error('Delete playbook error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete playbook'
        }
      });
    }
  }
}

export const playbooksController = new PlaybooksController();
