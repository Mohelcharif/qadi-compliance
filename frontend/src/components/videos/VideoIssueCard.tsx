import { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Eye, Volume2, Type, AlertTriangle } from 'lucide-react';
import type { VideoIssue } from '../../types';
import { SeverityBadge } from '../common';

interface VideoIssueCardProps {
  issue: VideoIssue;
  onSeek?: (timestamp: number) => void;
}

export function VideoIssueCard({ issue, onSeek }: VideoIssueCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTypeIcon = () => {
    switch (issue.type) {
      case 'visual':
        return <Eye className="w-4 h-4" />;
      case 'audio':
        return <Volume2 className="w-4 h-4" />;
      case 'text':
        return <Type className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getTypeLabel = () => {
    return issue.type.charAt(0).toUpperCase() + issue.type.slice(1);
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
            <div className={`p-2 rounded-lg ${
              issue.severity === 'high' ? 'bg-danger-100 text-danger-700' :
              issue.severity === 'medium' ? 'bg-warning-100 text-warning-700' :
              'bg-success-100 text-success-700'
            }`}>
              {getTypeIcon()}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek?.(issue.timestamp);
                  }}
                  className="flex items-center space-x-1 text-primary-600 hover:text-primary-800 font-medium text-sm"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatTimestamp(issue.timestamp)}</span>
                </button>
                <span className="text-xs text-gray-400">•</span>
                <span className="text-xs text-gray-600">{getTypeLabel()}</span>
                <SeverityBadge severity={issue.severity} />
              </div>
              <p className="text-sm text-gray-900 font-medium">{issue.description}</p>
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
          {/* Frame Image (for visual issues) */}
          {issue.frameUrl && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-2">Frame Reference</h5>
              <img
                src={issue.frameUrl}
                alt="Issue frame"
                className="w-full rounded border border-gray-200"
              />
            </div>
          )}

          {/* Rationale */}
          <div>
            <h5 className="text-sm font-medium text-gray-900 mb-1">Rationale</h5>
            <p className="text-sm text-gray-600">{issue.rationale}</p>
          </div>

          {/* FTC Citation */}
          {issue.ftcCitation && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-1">FTC Citation</h5>
              <p className="text-sm text-gray-600 italic">{issue.ftcCitation}</p>
            </div>
          )}

          {/* Suggested Fix */}
          {issue.suggestedFix && (
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-1">Suggested Fix</h5>
              <div className="bg-gray-50 rounded p-3 text-sm text-gray-700">
                {issue.suggestedFix}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
