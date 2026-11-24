import { BookOpen } from "lucide-react";

export interface SourcesChipProps {
  sources: string[];
}

export const SourcesChip: React.FC<SourcesChipProps> = ({ sources }) => (
  <details className="analysis__sources-chip">
    <summary>
      <BookOpen size={12} />
      Fuentes ({sources.length})
    </summary>
    <span>{sources.join(' · ')}</span>
  </details>
);
