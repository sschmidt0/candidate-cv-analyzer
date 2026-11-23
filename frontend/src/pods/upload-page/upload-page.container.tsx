import type { UploadedFile } from "../../types";
import { UploadPageComponent } from "./upload-page.component";

export interface UploadPageContainerProps {
  cvFiles: UploadedFile[];
  jobText: string;
  onAnalyze: (cvFiles: UploadedFile[], jobText: string) => Promise<void>;
  onCvFilesChange: (files: UploadedFile[]) => void;
  onJobTextChange: (text: string) => void;
}

export const UploadPageContainer: React.FC<UploadPageContainerProps> = ({ cvFiles, onAnalyze, onCvFilesChange, jobText, onJobTextChange }) => {
  return <UploadPageComponent cvFiles={cvFiles} onAnalyze={onAnalyze} onCvFilesChange={onCvFilesChange} jobText={jobText} onJobTextChange={onJobTextChange} />;
};