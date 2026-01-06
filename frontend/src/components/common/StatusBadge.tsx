import type { DocumentStatus } from '../../types';

interface StatusBadgeProps {
  status: DocumentStatus | string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = {
    under_review: {
      bg: 'bg-warning-100',
      text: 'text-warning-800',
      label: 'Under Review',
    },
    approved: {
      bg: 'bg-success-100',
      text: 'text-success-800',
      label: 'Approved',
    },
    rejected: {
      bg: 'bg-danger-100',
      text: 'text-danger-800',
      label: 'Rejected',
    },
    pending: {
      bg: 'bg-gray-100',
      text: 'text-gray-800',
      label: 'Pending',
    },
    in_progress: {
      bg: 'bg-primary-100',
      text: 'text-primary-800',
      label: 'In Progress',
    },
    completed: {
      bg: 'bg-success-100',
      text: 'text-success-800',
      label: 'Completed',
    },
    failed: {
      bg: 'bg-danger-100',
      text: 'text-danger-800',
      label: 'Failed',
    },
  };

  const style = styles[status as keyof typeof styles] || styles.pending;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text}`}
    >
      {style.label}
    </span>
  );
}

interface SeverityBadgeProps {
  severity: 'high' | 'medium' | 'low';
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const styles = {
    high: {
      bg: 'bg-danger-100',
      text: 'text-danger-800',
      label: 'High',
    },
    medium: {
      bg: 'bg-warning-100',
      text: 'text-warning-800',
      label: 'Medium',
    },
    low: {
      bg: 'bg-success-100',
      text: 'text-success-800',
      label: 'Low',
    },
  };

  const style = styles[severity];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text}`}
    >
      {style.label}
    </span>
  );
}
