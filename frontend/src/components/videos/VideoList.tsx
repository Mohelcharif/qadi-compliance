import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Video as VideoIcon, Play } from 'lucide-react';
import type { Video } from '../../types';
import { StatusBadge } from '../common';

interface VideoListProps {
  videos: Video[];
  selectedVideoId?: string;
  isLoading?: boolean;
}

export function VideoList({ videos, selectedVideoId, isLoading }: VideoListProps) {
  if (isLoading) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-gray-500">Loading videos...</p>
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="p-8 text-center">
        <VideoIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-sm font-medium text-gray-900 mb-2">No videos found</h3>
        <p className="text-xs text-gray-500">Upload your first marketing video.</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {videos.map((video) => (
        <Link
          key={video.id}
          to={`/videos/${video.id}`}
          className={`block p-4 hover:bg-gray-50 transition-colors ${
            selectedVideoId === video.id ? 'bg-primary-50' : ''
          }`}
        >
          <div className="flex items-start space-x-3">
            {/* Thumbnail */}
            <div className="flex-shrink-0 w-16 h-12 bg-gray-200 rounded overflow-hidden relative">
              {video.thumbnailUrl ? (
                <img
                  src={video.thumbnailUrl}
                  alt={video.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Play className="w-6 h-6 text-gray-400" />
                </div>
              )}
            </div>

            {/* Video Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-gray-900 truncate">
                {video.name}
              </h4>
              <div className="mt-1 flex items-center space-x-2">
                {video.analysis?.status && (
                  <StatusBadge status={video.analysis.status} />
                )}
                {video.analysis?.complianceScore !== undefined && (
                  <span className="text-xs text-gray-500">
                    {video.analysis.complianceScore}% compliant
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {format(new Date(video.uploadedAt), 'MMM d, yyyy')}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
