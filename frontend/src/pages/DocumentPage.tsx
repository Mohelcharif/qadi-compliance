import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '../components/layout';
import { DocumentDetail } from '../components/documents';
import { LoadingSpinner, Button } from '../components/common';
import { documentsAPI, risksAPI } from '../services/api';

export function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch document
  const { data: document, isLoading: isLoadingDocument } = useQuery({
    queryKey: ['document', id],
    queryFn: () => documentsAPI.getById(id!),
    enabled: !!id,
  });

  // Fetch risks
  const { data: risks = [], isLoading: isLoadingRisks } = useQuery({
    queryKey: ['risks', id],
    queryFn: () => risksAPI.getByDocumentId(id!),
    enabled: !!id,
  });

  // Risk feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: ({ riskId, feedback }: { riskId: string; feedback: 'approved' | 'rejected' }) =>
      risksAPI.submitFeedback(riskId, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['risks', id] });
    },
  });

  const handleRiskFeedback = async (riskId: string, feedback: 'approved' | 'rejected') => {
    await feedbackMutation.mutateAsync({ riskId, feedback });
  };

  if (isLoadingDocument) {
    return (
      <Layout>
        <LoadingSpinner text="Loading document..." />
      </Layout>
    );
  }

  if (!document) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Document not found</h2>
          <p className="text-gray-500 mb-6">
            The document you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate('/')}>Back to Dashboard</Button>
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
            onClick={() => navigate('/')}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Documents
          </button>
        </div>

        {/* Document Detail */}
        <DocumentDetail
          document={document}
          risks={risks}
          onRiskFeedback={handleRiskFeedback}
          isLoadingRisks={isLoadingRisks}
        />
      </div>
    </Layout>
  );
}
