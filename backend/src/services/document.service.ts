import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

export class DocumentService {
  /**
   * Extract text from a PDF file
   */
  async extractTextFromPDF(filePath: string): Promise<{ text: string; pageCount: number }> {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);

      return {
        text: pdfData.text,
        pageCount: pdfData.numpages
      };
    } catch (error) {
      console.error('PDF extraction error:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  /**
   * Extract text from a DOCX file
   */
  async extractTextFromDOCX(filePath: string): Promise<{ text: string; pageCount: number }> {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      const text = result.value;

      // Estimate page count based on text length
      // Average ~2500 characters per page
      const estimatedPageCount = Math.max(1, Math.ceil(text.length / 2500));

      return {
        text,
        pageCount: estimatedPageCount
      };
    } catch (error) {
      console.error('DOCX extraction error:', error);
      throw new Error('Failed to extract text from DOCX');
    }
  }

  /**
   * Extract text from a DOC file (legacy Word format)
   */
  async extractTextFromDOC(filePath: string): Promise<{ text: string; pageCount: number }> {
    // mammoth supports both .doc and .docx
    return this.extractTextFromDOCX(filePath);
  }

  /**
   * Extract text from a TXT file
   */
  async extractTextFromTXT(filePath: string): Promise<{ text: string; pageCount: number }> {
    try {
      const text = fs.readFileSync(filePath, 'utf-8');
      const estimatedPageCount = Math.max(1, Math.ceil(text.length / 2500));

      return {
        text,
        pageCount: estimatedPageCount
      };
    } catch (error) {
      console.error('TXT extraction error:', error);
      throw new Error('Failed to read text file');
    }
  }

  /**
   * Extract text from PPTX (PowerPoint)
   * Note: This is a simplified implementation. For production, consider using a dedicated PPTX parser
   */
  async extractTextFromPPTX(filePath: string): Promise<{ text: string; pageCount: number }> {
    try {
      // For now, return placeholder text
      // In a real implementation, you'd use a library like officegen or pptx-parser
      const fileName = path.basename(filePath);
      return {
        text: `PowerPoint presentation: ${fileName}\n\nNote: Full text extraction from PPTX files requires additional processing.`,
        pageCount: 1
      };
    } catch (error) {
      console.error('PPTX extraction error:', error);
      throw new Error('Failed to extract text from PPTX');
    }
  }

  /**
   * Extract text from any supported document type
   */
  async extractText(filePath: string, fileType: string): Promise<{ text: string; pageCount: number }> {
    const extension = path.extname(filePath).toLowerCase();

    switch (fileType) {
      case 'application/pdf':
        return this.extractTextFromPDF(filePath);

      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return this.extractTextFromDOCX(filePath);

      case 'application/msword':
        return this.extractTextFromDOC(filePath);

      case 'text/plain':
        return this.extractTextFromTXT(filePath);

      case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
        return this.extractTextFromPPTX(filePath);

      default:
        // Try to infer from extension
        if (extension === '.pdf') {
          return this.extractTextFromPDF(filePath);
        } else if (extension === '.docx') {
          return this.extractTextFromDOCX(filePath);
        } else if (extension === '.doc') {
          return this.extractTextFromDOC(filePath);
        } else if (extension === '.txt') {
          return this.extractTextFromTXT(filePath);
        } else if (extension === '.pptx') {
          return this.extractTextFromPPTX(filePath);
        }

        throw new Error(`Unsupported file type: ${fileType}`);
    }
  }

  /**
   * Delete a file from the filesystem
   */
  async deleteFile(filePath: string): Promise<void> {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      console.error('File deletion error:', error);
      throw new Error('Failed to delete file');
    }
  }
}

export const documentService = new DocumentService();
