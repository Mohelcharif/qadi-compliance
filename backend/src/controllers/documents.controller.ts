import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { DocumentModel } from '../models/Document.model.js';
import { Playbook } from '../models/Playbook.model.js';
import { documentService } from '../services/document.service.js';
import { aiService } from '../services/ai.service.js';
import mongoose from 'mongoose';
import path from 'path';

export class DocumentsController {
  /**
   * List documents with pagination, search, and filters
   */
  async listDocuments(req: AuthRequest, res: Response): Promise<void> {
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
      const [documents, total] = await Promise.all([
        DocumentModel.find(query)
          .populate('uploadedBy', 'name email')
          .populate('playbook', 'name version')
          .sort(sort)
          .skip(skip)
          .limit(limitNum)
          .lean(),
        DocumentModel.countDocuments(query)
      ]);

      res.status(200).json({
        success: true,
        data: {
          documents,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total,
            totalPages: Math.ceil(total / limitNum)
          }
        }
      });
    } catch (error) {
      console.error('List documents error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to list documents'
        }
      });
    }
  }

  /**
   * Upload a new document
   */
  async uploadDocument(req: AuthRequest, res: Response): Promise<void> {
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

      const { playbookId, name } = req.body;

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

      // Extract text from document
      let extractedText = '';
      let pageCount = 0;

      try {
        const extraction = await documentService.extractText(req.file.path, req.file.mimetype);
        extractedText = extraction.text;
        pageCount = extraction.pageCount;
      } catch (error) {
        console.error('Text extraction error:', error);
        // Continue with empty text if extraction fails
      }

      // Create document record
      const document = await DocumentModel.create({
        name: name || req.file.originalname,
        originalFilename: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        pageCount,
        extractedText,
        playbook: playbookId,
        uploadedBy: req.user!.userId,
        status: 'pending-upload'
      });

      res.status(201).json({
        success: true,
        data: {
          document: await document.populate(['uploadedBy', 'playbook'])
        },
        message: 'Document uploaded successfully'
      });
    } catch (error) {
      console.error('Upload document error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to upload document'
        }
      });
    }
  }

  /**
   * Get a single document
   */
  async getDocument(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid document ID'
          }
        });
        return;
      }

      const document = await DocumentModel.findOne({ _id: id, deleted: false })
        .populate('uploadedBy', 'name email')
        .populate('playbook', 'name version rules');

      if (!document) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          document
        }
      });
    } catch (error) {
      console.error('Get document error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to get document'
        }
      });
    }
  }

  /**
   * Update a document
   */
  async updateDocument(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { name, status, metadata } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid document ID'
          }
        });
        return;
      }

      const document = await DocumentModel.findOne({ _id: id, deleted: false });

      if (!document) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found'
          }
        });
        return;
      }

      // Update fields
      if (name) document.name = name;
      if (status) document.status = status;
      if (metadata) {
        document.metadata = { ...document.metadata, ...metadata };
      }
      document.lastModified = new Date();

      await document.save();

      res.status(200).json({
        success: true,
        data: {
          document: await document.populate(['uploadedBy', 'playbook'])
        },
        message: 'Document updated successfully'
      });
    } catch (error) {
      console.error('Update document error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to update document'
        }
      });
    }
  }

  /**
   * Delete a document (soft delete)
   */
  async deleteDocument(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid document ID'
          }
        });
        return;
      }

      const document = await DocumentModel.findOne({ _id: id, deleted: false });

      if (!document) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found'
          }
        });
        return;
      }

      // Soft delete
      document.deleted = true;
      document.deletedAt = new Date();
      document.deletedBy = new mongoose.Types.ObjectId(req.user!.userId);
      await document.save();

      // Optionally delete the physical file
      // await documentService.deleteFile(document.filePath);

      res.status(200).json({
        success: true,
        message: 'Document deleted successfully'
      });
    } catch (error) {
      console.error('Delete document error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete document'
        }
      });
    }
  }

  /**
   * Trigger AI analysis on a document
   */
  async triggerAnalysis(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid document ID'
          }
        });
        return;
      }

      const document = await DocumentModel.findOne({ _id: id, deleted: false }).populate('playbook');

      if (!document) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found'
          }
        });
        return;
      }

      if (!document.extractedText) {
        res.status(400).json({
          success: false,
          error: {
            code: 'NO_TEXT',
            message: 'Document has no extracted text to analyze'
          }
        });
        return;
      }

      // Perform AI analysis
      const playbook = document.playbook as any;
      const analysis = await aiService.analyzeDocument(
        document.extractedText,
        document.name,
        playbook.rules
      );

      // Save analysis results
      document.analysis = {
        performedAt: new Date(),
        overallRiskScore: analysis.overallRiskScore,
        riskRationale: analysis.riskRationale,
        issues: analysis.complianceIssues,
        caseLaw: analysis.relevantCaseLaw,
        suggestedEdits: analysis.suggestedEdits,
        keyFindings: analysis.keyFindings,
        executiveSummary: analysis.executiveSummary
      };

      document.status = 'under-review';
      document.lastModified = new Date();
      await document.save();

      res.status(200).json({
        success: true,
        data: {
          analysis: document.analysis
        },
        message: 'Analysis completed successfully'
      });
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'ANALYSIS_ERROR',
          message: 'Failed to analyze document'
        }
      });
    }
  }

  /**
   * Get analysis for a document
   */
  async getAnalysis(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ID',
            message: 'Invalid document ID'
          }
        });
        return;
      }

      const document = await DocumentModel.findOne({ _id: id, deleted: false });

      if (!document) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found'
          }
        });
        return;
      }

      if (!document.analysis) {
        res.status(404).json({
          success: false,
          error: {
            code: 'NO_ANALYSIS',
            message: 'No analysis available for this document'
          }
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: {
          analysis: document.analysis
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
   * Add a comment to a document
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
            message: 'Invalid document ID'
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

      const document = await DocumentModel.findOne({ _id: id, deleted: false });

      if (!document) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found'
          }
        });
        return;
      }

      // Add comment
      document.comments.push({
        userId: req.user!.userId,
        userEmail: req.user!.email,
        text,
        createdAt: new Date(),
        resolved: false
      });

      await document.save();

      res.status(201).json({
        success: true,
        data: {
          comment: document.comments[document.comments.length - 1]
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

export const documentsController = new DocumentsController();
