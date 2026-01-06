import { ReactNode } from 'react';
import { Header } from './Header';

interface LayoutProps {
  children: ReactNode;
  onUploadDocument?: () => void;
  onUploadVideo?: () => void;
}

export function Layout({ children, onUploadDocument, onUploadVideo }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header onUploadDocument={onUploadDocument} onUploadVideo={onUploadVideo} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
