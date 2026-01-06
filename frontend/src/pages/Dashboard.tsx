import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Filter } from 'lucide-react';
import { Layout } from '../components/layout';
import { DocumentList, UploadModal } from '../components/documents';
import { Input, Button } from '../components/common';
import { documentsAPI, playbooksAPI } from '../services/api';
import type { DocumentStatus } from '../types';

export function Dashboard() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Fetch documents
  const { data: documents = [], isLoading: isLoadingDocuments } = useQuery({
    queryKey: ['documents', statusFilter],
    queryFn: () => documentsAPI.getAll(
      statusFilter !== 'all' ? { status: statusFilter } : undefined
    ),
  });

  // Fetch playbooks
  const { data: playbooks = [] } = useQuery({
    queryKey: ['playbooks'],
    queryFn: () => playbooksAPI.getAll(),
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: ({ file, playbookId }: { file: File; playbookId: string }) =>
      documentsAPI.upload(file, playbookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => documentsAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });

  // Filter documents by search term
  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpload = async (file: File, playbookId: string) => {
    await uploadMutation.mutateAsync({ file, playbookId });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <Layout onUploadDocument={() => setIsUploadModalOpen(true)}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-500 mt-1">
            Manage and review your legal documents for compliance
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="sm:w-64">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as DocumentStatus | 'all')}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none appearance-none bg-white"
              >
                <option value="all">All Status</option>
                <option value="under_review">Under Review</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Document List */}
        <DocumentList
          documents={filteredDocuments}
          onDelete={handleDelete}
          isLoading={isLoadingDocuments}
        />
      </div>

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUpload}
        playbooks={playbooks}
      />
    </Layout>
  );
}
