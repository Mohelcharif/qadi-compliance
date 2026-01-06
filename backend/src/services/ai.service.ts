import Anthropic from '@anthropic-ai/sdk';
import { getAnthropicClient, AI_MODELS } from '../config/ai.js';
import {
  AIAnalysisResponse,
  VideoAnalysisResponse,
  ComplianceIssue,
  CaseLaw,
  SuggestedEdit,
  VideoIssue,
  PlaybookRule,
  ApplicableLaw
} from '../types/index.js';
import { v4 as uuidv4 } from 'uuid';

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class AIService {
  private client: Anthropic;

  constructor() {
    this.client = getAnthropicClient();
  }

  async analyzeDocument(
    documentText: string,
    documentName: string,
    playbookRules: PlaybookRule[]
  ): Promise<AIAnalysisResponse> {
    try {
      const prompt = this.buildDocumentAnalysisPrompt(documentText, documentName, playbookRules);

      const message = await this.client.messages.create({
        model: AI_MODELS.analysis,
        max_tokens: 8000,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return this.parseDocumentAnalysis(responseText);
    } catch (error) {
      console.error('AI analysis error:', error);
      throw new Error('Failed to analyze document with AI');
    }
  }

  async analyzeVideo(videoDescription: string, playbookRules: PlaybookRule[]): Promise<VideoAnalysisResponse> {
    try {
      const prompt = this.buildVideoAnalysisPrompt(videoDescription, playbookRules);

      const message = await this.client.messages.create({
        model: AI_MODELS.analysis,
        max_tokens: 6000,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
      return this.parseVideoAnalysis(responseText);
    } catch (error) {
      console.error('AI video analysis error:', error);
      throw new Error('Failed to analyze video with AI');
    }
  }

  async chatWithAI(
    conversationHistory: ConversationMessage[],
    documentContext?: string
  ): Promise<string> {
    try {
      const systemPrompt = documentContext
        ? `You are a legal compliance assistant specializing in environmental claims and greenwashing regulations.
           You are analyzing the following document:\n\n${documentContext.substring(0, 4000)}`
        : 'You are a legal compliance assistant specializing in environmental claims and greenwashing regulations.';

      const messages = conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      const message = await this.client.messages.create({
        model: AI_MODELS.chat,
        max_tokens: 4000,
        temperature: 0.7,
        system: systemPrompt,
        messages: messages as Anthropic.MessageParam[]
      });

      return message.content[0].type === 'text' ? message.content[0].text : '';
    } catch (error) {
      console.error('AI chat error:', error);
      throw new Error('Failed to get AI response');
    }
  }

  private buildDocumentAnalysisPrompt(
    documentText: string,
    documentName: string,
    rules: PlaybookRule[]
  ): string {
    const rulesText = rules
      .map(
        rule => `
Category: ${rule.category}
Title: ${rule.title}
Severity: ${rule.severity}
Description: ${rule.description}
${rule.mustInclude ? `Must Include: ${rule.mustInclude.join(', ')}` : ''}
${rule.mustNotInclude ? `Must NOT Include: ${rule.mustNotInclude.join(', ')}` : ''}
AI Instruction: ${rule.aiInstruction}
---`
      )
      .join('\n');

    return `You are an expert legal compliance analyst specializing in environmental claims and FTC Green Guides.
Analyze the following document for greenwashing, false environmental claims, and compliance issues.

Document Name: ${documentName}

COMPLIANCE RULES TO CHECK:
${rulesText}

DOCUMENT CONTENT:
${documentText.substring(0, 50000)}

Provide a comprehensive analysis in the following JSON format:
{
  "overallRiskScore": <number 0-10, where 0=no risk, 10=critical risk>,
  "riskRationale": "<explanation of the overall risk assessment>",
  "complianceIssues": [
    {
      "id": "<unique-id>",
      "category": "<greenwashing|environmental-claims|substantiation|disclosure|other>",
      "severity": "<high|medium|low>",
      "description": "<detailed issue description>",
      "pageReferences": [<page numbers>],
      "affectedClauses": ["<specific text snippets>"],
      "recommendation": "<actionable recommendation>",
      "textSnippet": "<relevant excerpt from document>"
    }
  ],
  "relevantCaseLaw": [
    {
      "caseName": "<case name>",
      "citation": "<legal citation>",
      "relevance": "<why this case is relevant>",
      "impact": "<potential impact on this document>"
    }
  ],
  "applicableLaws": [
    {
      "lawName": "<FTC Green Guides, CAA, etc>",
      "status": "<compliant|non-compliant|review-needed>",
      "details": "<explanation>",
      "requirements": ["<specific requirements>"]
    }
  ],
  "suggestedEdits": [
    {
      "id": "<unique-id>",
      "pageNumber": <number>,
      "originalText": "<text to change>",
      "suggestedText": "<replacement text>",
      "rationale": "<why this change is needed>",
      "priority": "<critical|recommended|optional>"
    }
  ],
  "keyFindings": ["<important finding 1>", "<important finding 2>"],
  "executiveSummary": "<2-3 paragraph summary of analysis>"
}

Return ONLY valid JSON, no other text.`;
  }

  private buildVideoAnalysisPrompt(videoDescription: string, rules: PlaybookRule[]): string {
    const rulesText = rules
      .map(rule => `${rule.category}: ${rule.description} (Severity: ${rule.severity})`)
      .join('\n');

    return `You are an expert compliance analyst for video marketing content.
Analyze the following video description for greenwashing and environmental compliance issues.

COMPLIANCE RULES:
${rulesText}

VIDEO DESCRIPTION:
${videoDescription}

Provide analysis in the following JSON format:
{
  "complianceScore": <number 0-10, where 10=fully compliant, 0=major violations>,
  "issuesDetected": <total number of issues>,
  "executiveSummary": "<brief summary of findings>",
  "issues": [
    {
      "id": "<unique-id>",
      "timestamp": <seconds into video>,
      "type": "<text|image|audio>",
      "category": "<greenwashing|environmental-claims|substantiation|other>",
      "severity": "<high|medium|low>",
      "description": "<issue description>",
      "rationale": "<why this is an issue>",
      "content": "<problematic content>"
    }
  ]
}

Return ONLY valid JSON, no other text.`;
  }

  private parseDocumentAnalysis(responseText: string): AIAnalysisResponse {
    try {
      // Extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Ensure all required fields exist with defaults
      return {
        overallRiskScore: parsed.overallRiskScore || 0,
        riskRationale: parsed.riskRationale || 'No rationale provided',
        complianceIssues: (parsed.complianceIssues || []).map((issue: any) => ({
          id: issue.id || uuidv4(),
          category: issue.category || 'other',
          severity: issue.severity || 'low',
          description: issue.description || '',
          pageReferences: issue.pageReferences || [],
          affectedClauses: issue.affectedClauses || [],
          recommendation: issue.recommendation || '',
          textSnippet: issue.textSnippet
        })) as ComplianceIssue[],
        relevantCaseLaw: (parsed.relevantCaseLaw || []).map((caseLaw: any) => ({
          caseName: caseLaw.caseName || '',
          citation: caseLaw.citation || '',
          relevance: caseLaw.relevance || '',
          impact: caseLaw.impact || ''
        })) as CaseLaw[],
        applicableLaws: (parsed.applicableLaws || []).map((law: any) => ({
          lawName: law.lawName || '',
          status: law.status || 'review-needed',
          details: law.details || '',
          requirements: law.requirements || []
        })) as ApplicableLaw[],
        suggestedEdits: (parsed.suggestedEdits || []).map((edit: any) => ({
          id: edit.id || uuidv4(),
          pageNumber: edit.pageNumber || 1,
          lineNumber: edit.lineNumber,
          originalText: edit.originalText || '',
          suggestedText: edit.suggestedText || '',
          rationale: edit.rationale || '',
          priority: edit.priority || 'optional'
        })) as SuggestedEdit[],
        keyFindings: parsed.keyFindings || [],
        executiveSummary: parsed.executiveSummary || 'No summary available'
      };
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      console.error('Response text:', responseText);
      // Return default analysis if parsing fails
      return {
        overallRiskScore: 0,
        riskRationale: 'Analysis parsing failed',
        complianceIssues: [],
        relevantCaseLaw: [],
        applicableLaws: [],
        suggestedEdits: [],
        keyFindings: [],
        executiveSummary: 'Failed to parse AI analysis. Please try again.'
      };
    }
  }

  private parseVideoAnalysis(responseText: string): VideoAnalysisResponse {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in AI response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      return {
        complianceScore: parsed.complianceScore || 0,
        issuesDetected: parsed.issuesDetected || 0,
        executiveSummary: parsed.executiveSummary || 'No summary available',
        issues: (parsed.issues || []).map((issue: any) => ({
          id: issue.id || uuidv4(),
          timestamp: issue.timestamp || 0,
          type: issue.type || 'text',
          category: issue.category || 'other',
          severity: issue.severity || 'low',
          description: issue.description || '',
          rationale: issue.rationale || '',
          content: issue.content,
          imageUrl: issue.imageUrl
        })) as VideoIssue[]
      };
    } catch (error) {
      console.error('Failed to parse video analysis:', error);
      return {
        complianceScore: 0,
        issuesDetected: 0,
        executiveSummary: 'Failed to parse video analysis. Please try again.',
        issues: []
      };
    }
  }
}

export const aiService = new AIService();
