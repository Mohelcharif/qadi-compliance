import { useState } from 'react';
import { ChevronDown, ChevronUp, ThumbsUp, ThumbsDown, AlertTriangle } from 'lucide-react';
import type { Risk } from '../../types';
import { SeverityBadge } from '../common';

interface RiskCardProps {
  risk: Risk;
  onFeedback?: (riskId: string, feedback: 'approved' | 'rejected') => void;
}

export function RiskCard({ risk, onFeedback }: RiskCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFeedback = (feedback: 'approved' | 'rejected') => {
    if (onFeedback) {
      onFeedback(risk.id, feedback);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div
        className="p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1">
            <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
              risk.severity === 'high' ? 'text-danger-600' :
              risk.severity === 'medium' ? 'text-warning-600' :
              'text-success-600'
            }`} />
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="font-medium text-gray-900">{risk.category}</h4>
                <SeverityBadge severity={risk.severity} />
              </div>
              <p className="text-sm text-gray-600">{risk.description}</p>
              {risk.location && (
                <div className="text-xs text-gray-500 mt-1">
                  {risk.location.page && `Page ${risk.location.page}`}
                  {risk.location.section && ` • ${risk.location.section}`}
                  {risk.location.lineNumber && ` • Line ${risk.location.lineNumber}`}
                </div>
              )}
            </div>
          </div>
          <button className="ml-2 text-gray-400 hover:text-gray-600">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-100">
          {/* Rationale */}
          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-1">Rationale</h5>
            <p className="text-sm text-gray-600">{risk.rationale}</p>
          </div>

          {/* FTC Citation */}
          {risk.ftcCitation && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-1">FTC Citation</h5>
              <p className="text-sm text-gray-600 italic">{risk.ftcCitation}</p>
            </div>
          )}

          {/* Suggested Edit */}
          {risk.suggestedEdit && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-1">Suggested Edit</h5>
              <div className="bg-gray-50 rounded p-3 text-sm text-gray-700">
                {risk.suggestedEdit}
              </div>
            </div>
          )}

          {/* Feedback Buttons */}
          <div className="flex items-center space-x-2 pt-2">
            <span className="text-sm text-gray-600">Was this helpful?</span>
            <button
              onClick={() => handleFeedback('approved')}
              className={`p-1.5 rounded transition-colors ${
                risk.feedback === 'approved'
                  ? 'bg-success-100 text-success-700'
                  : 'text-gray-400 hover:text-success-600 hover:bg-success-50'
              }`}
              title="Approve"
            >
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleFeedback('rejected')}
              className={`p-1.5 rounded transition-colors ${
                risk.feedback === 'rejected'
                  ? 'bg-danger-100 text-danger-700'
                  : 'text-gray-400 hover:text-danger-600 hover:bg-danger-50'
              }`}
              title="Reject"
            >
              <ThumbsDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
