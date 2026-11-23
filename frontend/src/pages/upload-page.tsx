import type { UploadedFile } from '../types';
import { UploadPageContainer } from '../pods/upload-page';

interface UploadPageProps {
  cvFiles: UploadedFile[];
  jobText: string;
  onAnalyze: (cvFiles: UploadedFile[], jobText: string) => Promise<void>;
  onCvFilesChange: (files: UploadedFile[]) => void;
  onJobTextChange: (text: string) => void;
}

export default function UploadPage({ onAnalyze, cvFiles, onCvFilesChange, jobText, onJobTextChange }: UploadPageProps) {
  return <UploadPageContainer onAnalyze={onAnalyze} cvFiles={cvFiles} onCvFilesChange={onCvFilesChange} jobText={jobText} onJobTextChange={onJobTextChange} />;
}