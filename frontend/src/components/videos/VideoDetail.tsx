import { useState } from 'react';
import { AlertCircle, Play } from 'lucide-react';
import type { Video, VideoIssue } from '../../types';
import { StatusBadge, LoadingSpinner, SeverityBadge } from '../common';
import { VideoIssueCard } from './VideoIssueCard';

interface VideoDetailProps {
  video: Video;
  issues: VideoIssue[];
  isLoadingIssues?: boolean;
}

export function VideoDetail({ video, issues, isLoadingIssues }: VideoDetailProps) {
  const [currentTime, setCurrentTime] = useState(0);

  const complianceScore = video.analysis?.complianceScore ?? 0;
  const getComplianceStatus = (score: number) => {
    if (score >= 90) return { label: 'Approved', color: 'success' };
    if (score >= 70) return { label: 'Review Needed', color: 'warning' };
    return { label: 'Rejected', color: 'danger' };
  };

  const status = getComplianceStatus(complianceScore);

  const highIssues = issues.filter((i) => i.severity === 'high');
  const mediumIssues = issues.filter((i) => i.severity === 'medium');
  const lowIssues = issues.filter((i) => i.severity === 'low');

  const handleSeek = (timestamp: number) => {
    setCurrentTime(timestamp);
    // In production, this would control the video player
    console.log('Seeking to:', timestamp);
  };

  return (
    <div className="space-y-6">
      {/* Video Player Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Video Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{video.name}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Uploaded by {video.uploader?.email || video.uploadedBy}
              </p>
            </div>
            {video.analysis?.status && (
              <StatusBadge status={video.analysis.status} />
            )}
          </div>
        </div>

        {/* Video Player */}
        <div className="bg-black aspect-video relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white">
              <Play className="w-16 h-16 mx-auto mb-4 opacity-75" />
              <p className="text-sm opacity-75">
                Video player placeholder
                <br />
                <span className="text-xs">
                  In production, integrate video.js or similar:{' '}
                  <a
                    href={video.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-400 hover:underline"
                  >
                    {video.name}
                  </a>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Score Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-500 mb-1">
              Compliance Score
            </h3>
            <div className="flex items-center space-x-3">
              <span className="text-4xl font-bold text-gray-900">
                {complianceScore}%
              </span>
              <SeverityBadge
                severity={
                  status.color === 'success' ? 'low' :
                  status.color === 'warning' ? 'medium' : 'high'
                }
              />
            </div>
          </div>
          <div className="text-right">
            <div className={`inline-flex items-center px-4 py-2 rounded-lg ${
              status.color === 'success' ? 'bg-success-100 text-success-800' :
              status.color === 'warning' ? 'bg-warning-100 text-warning-800' :
              'bg-danger-100 text-danger-800'
            }`}>
              <span className="font-medium">{status.label}</span>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {issues.length} {issues.length === 1 ? 'issue' : 'issues'} detected
            </p>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Compliance Issues
          </h3>
        </div>

        <div className="p-4">
          {isLoadingIssues ? (
            <LoadingSpinner text="Analyzing video..." />
          ) : issues.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">No compliance issues found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* High Severity Issues */}
              {highIssues.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    High Priority ({highIssues.length})
                  </h4>
                  <div className="space-y-3">
                    {highIssues.map((issue) => (
                      <VideoIssueCard
                        key={issue.id}
                        issue={issue}
                        onSeek={handleSeek}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Medium Severity Issues */}
              {mediumIssues.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Medium Priority ({mediumIssues.length})
                  </h4>
                  <div className="space-y-3">
                    {mediumIssues.map((issue) => (
                      <VideoIssueCard
                        key={issue.id}
                        issue={issue}
                        onSeek={handleSeek}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Low Severity Issues */}
              {lowIssues.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                    Low Priority ({lowIssues.length})
                  </h4>
                  <div className="space-y-3">
                    {lowIssues.map((issue) => (
                      <VideoIssueCard
                        key={issue.id}
                        issue={issue}
                        onSeek={handleSeek}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
