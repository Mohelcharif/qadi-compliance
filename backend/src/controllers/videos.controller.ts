import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { Video } from '../models/Video.model.js';
import { Playbook } from '../models/Playbook.model.js';
import { aiService } from '../services/ai.service.js';
import mongoose from 'mongoose';

export class VideosController {
  /**
   * List videos with pagination and filters
   */
  async listVideos(req: AuthRequest, res: Response): Promise<void> {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        status,
        playbook,
        sortBy = 'uploadedAt',
        sortOrder = 'desc'
      } = req.query;

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const skip = (pageNum - 1) * limitNum;

      // Build query
      const query: any = { deleted: false };

      if (search) {
        query.$text = { $search: search as string };
      }

      if (status) {
        query.status = status;
      }

      if (playbook) {
        query.playbook = playbook;
      }

      // Build sort
      const sort: any = {};
      sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

      // Execute query
      const [videos, total] = await Promise.all([
        Video.find(query)
          .populate('uploadedBy', 'name email')
          .populate('playbook', 'name version')
          .sort(sort)
          .skip(skip)
          .limit(limitNum)
          .lean(),
        Video.countDocuments(query)
      ]);

      res.status(200).json({
        success: true,
        data: {
          videos,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum)
          }
        }
      });
    } catch (error) {
      console.error('List videos error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to list videos'
        }
      });
    }
  }

  /**
   * Upload a new video
   */
  async uploadVideo(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'No file uploaded'
          }
        });
        return;
      }

      const { playbookId, name, duration } = req.body;

      if (!playbookId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Playbook ID is required'
          }
        });
        return;
      }

      // Verify playbook exists
      const playbook = await Playbook.findById(playbookId);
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

      // Create video record
      const video = await Video.create({
        name: name || req.file.originalname,
        originalFilename: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        duration: duration ? parseFloat(duration) : 0,
        playbook: playbookId,
        uploadedBy: req.user!.userId,
        status: 'pending-upload'
      });

      res.status(201).json({
        success: true,
        data: {
          video: await video.populate(['uploadedBy', 'playbook'])
        },
        message: 'Video uploaded successfully'
      });
    } catch (error) {
      console.error('Upload video error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to upload video'
        }
      });
    }
  }

  /**
   * Get a single video
   */
  async getVideo(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid video ID'
          }
        });
        return;
      }

      const video = await Video.findOne({ _id: id, deleted: false })
        .populate('uploadedBy', 'name email')
        .populate('playbook', 'name version rules');

      if (!video) {
        res.status(404).json({
          success: false,
          error: {
            code: 'VIDEO_NOT_FOUND',
            message: 'Video not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          video
        }
      });
    } catch (error) {
      console.error('Get video error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get video'
        }
      });
    }
  }

  /**
   * Delete a video (soft delete)
   */
  async deleteVideo(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid video ID'
          }
        });
        return;
      }

      const video = await Video.findOne({ _id: id, deleted: false });

      if (!video) {
        res.status(404).json({
          success: false,
          error: {
            code: 'VIDEO_NOT_FOUND',
            message: 'Video not found'
          }
        });
        return;
      }

      // Soft delete
      video.deleted = true;
      video.deletedAt = new Date();
      video.deletedBy = new mongoose.Types.ObjectId(req.user!.userId);
      await video.save();

      res.status(200).json({
        success: true,
        message: 'Video deleted successfully'
      });
    } catch (error) {
      console.error('Delete video error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete video'
        }
      });
    }
  }

  /**
   * Get analysis for a video
   */
  async getAnalysis(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid video ID'
          }
        });
        return;
      }

      const video = await Video.findOne({ _id: id, deleted: false });

      if (!video) {
        res.status(404).json({
          success: false,
          error: {
            code: 'VIDEO_NOT_FOUND',
            message: 'Video not found'
          }
        });
        return;
      }

      if (!video.analysis) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NO_ANALYSIS',
            message: 'No analysis available for this video'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          analysis: video.analysis
        }
      });
    } catch (error) {
      console.error('Get analysis error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get analysis'
        }
      });
    }
  }

  /**
   * Trigger AI analysis on a video
   */
  async triggerAnalysis(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { videoDescription } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid video ID'
          }
        });
        return;
      }

      if (!videoDescription) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Video description is required for analysis'
          }
        });
        return;
      }

      const video = await Video.findOne({ _id: id, deleted: false }).populate('playbook');

      if (!video) {
        res.status(404).json({
          success: false,
          error: {
            code: 'VIDEO_NOT_FOUND',
            message: 'Video not found'
          }
        });
        return;
      }

      // Perform AI analysis
      const playbook = video.playbook as any;
      const analysis = await aiService.analyzeVideo(videoDescription, playbook.rules);

      // Save analysis results
      video.analysis = {
        performedAt: new Date(),
        complianceScore: analysis.complianceScore,
        issuesDetected: analysis.issuesDetected,
        executiveSummary: analysis.executiveSummary,
        issues: analysis.issues
      };

      video.status = 'under-review';
      video.lastModified = new Date();
      await video.save();

      res.status(200).json({
        success: true,
        data: {
          analysis: video.analysis
        },
        message: 'Video analysis completed successfully'
      });
    } catch (error) {
      console.error('Video analysis error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'ANALYSIS_ERROR',
          message: 'Failed to analyze video'
        }
      });
    }
  }

  /**
   * Add a comment to a video
   */
  async addComment(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { text } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid video ID'
          }
        });
        return;
      }

      if (!text) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Comment text is required'
          }
        });
        return;
      }

      const video = await Video.findOne({ _id: id, deleted: false });

      if (!video) {
        res.status(404).json({
          success: false,
          error: {
            code: 'VIDEO_NOT_FOUND',
            message: 'Video not found'
          }
        });
        return;
      }

      // Add comment
      video.comments.push({
        userId: req.user!.userId,
        userEmail: req.user!.email,
        text,
        createdAt: new Date(),
        resolved: false
      });

      await video.save();

      res.status(201).json({
        success: true,
        data: {
          comment: video.comments[video.comments.length - 1]
        },
        message: 'Comment added successfully'
      });
    } catch (error) {
      console.error('Add comment error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to add comment'
        }
      });
    }
  }
}

export const videosController = new VideosController();
