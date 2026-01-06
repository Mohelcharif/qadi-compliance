import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '../components/layout';
import { VideoDetail } from '../components/videos';
import { LoadingSpinner, Button } from '../components/common';
import { videosAPI, videoIssuesAPI } from '../services/api';

export function VideoPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Fetch video
  const { data: video, isLoading: isLoadingVideo } = useQuery({
    queryKey: ['video', id],
    queryFn: () => videosAPI.getById(id!),
    enabled: !!id,
  });

  // Fetch video issues
  const { data: issues = [], isLoading: isLoadingIssues } = useQuery({
    queryKey: ['videoIssues', id],
    queryFn: () => videoIssuesAPI.getByVideoId(id!),
    enabled: !!id,
  });

  if (isLoadingVideo) {
    return (
      <Layout>
        <LoadingSpinner text="Loading video..." />
      </Layout>
    );
  }

  if (!video) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Video not found</h2>
          <p className="text-gray-500 mb-6">
            The video you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate('/videos')}>Back to Videos</Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Back Button */}
        <div>
          <button
            onClick={() => navigate('/videos')}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Videos
          </button>
        </div>

        {/* Video Detail */}
        <VideoDetail
          video={video}
          issues={issues}
          isLoadingIssues={isLoadingIssues}
        />
      </div>
    </Layout>
  );
}
