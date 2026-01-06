import { AlertCircle } from 'lucide-react';
import type { Document, Risk } from '../../types';
import { StatusBadge, LoadingSpinner } from '../common';
import { RiskCard } from './RiskCard';

interface DocumentDetailProps {
  document: Document;
  risks: Risk[];
  onRiskFeedback?: (riskId: string, feedback: 'approved' | 'rejected') => void;
  isLoadingRisks?: boolean;
}

export function DocumentDetail({
  document,
  risks,
  onRiskFeedback,
  isLoadingRisks,
}: DocumentDetailProps) {
  const highRisks = risks.filter((r) => r.severity === 'high');
  const mediumRisks = risks.filter((r) => r.severity === 'medium');
  const lowRisks = risks.filter((r) => r.severity === 'low');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Document Viewer - Left Side */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Document Header */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-gray-900">{document.name}</h2>
              <StatusBadge status={document.status} />
            </div>
            <div className="text-sm text-gray-500">
              Playbook: {document.playbook?.name || 'N/A'} • Uploaded by{' '}
              {document.uploader?.email || document.uploadedBy}
            </div>
          </div>

          {/* Document Content */}
          <div className="p-6 bg-gray-50 min-h-[600px]">
            <div className="bg-white rounded border border-gray-200 p-8">
              <p className="text-gray-600 text-center">
                Document viewer placeholder
                <br />
                <span className="text-sm">
                  In production, integrate react-pdf to display:{' '}
                  <a
                    href={document.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:underline"
                  >
                    {document.name}
                  </a>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Risks Panel - Right Side */}
      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden sticky top-20">
          {/* Panel Header */}
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Compliance Risks
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {risks.length} {risks.length === 1 ? 'issue' : 'issues'} found
            </p>
          </div>

          {/* Risks List */}
          <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto space-y-3">
            {isLoadingRisks ? (
              <LoadingSpinner text="Analyzing document..." />
            ) : risks.length === 0 ? (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-500">No compliance risks found</p>
              </div>
            ) : (
              <>
                {/* High Severity Risks */}
                {highRisks.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      High Priority ({highRisks.length})
                    </h4>
                    <div className="space-y-2">
                      {highRisks.map((risk) => (
                        <RiskCard
                          key={risk.id}
                          risk={risk}
                          onFeedback={onRiskFeedback}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Medium Severity Risks */}
                {mediumRisks.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Medium Priority ({mediumRisks.length})
                    </h4>
                    <div className="space-y-2">
                      {mediumRisks.map((risk) => (
                        <RiskCard
                          key={risk.id}
                          risk={risk}
                          onFeedback={onRiskFeedback}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Low Severity Risks */}
                {lowRisks.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Low Priority ({lowRisks.length})
                    </h4>
                    <div className="space-y-2">
                      {lowRisks.map((risk) => (
                        <RiskCard
                          key={risk.id}
                          risk={risk}
                          onFeedback={onRiskFeedback}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
