import { useCallback, useState } from 'react';
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
} from 'lucide-react';
import type { UploadedFile } from '../../types';
import './file-upload.css';

interface FileUploadProps {
  accept: string;
  files: UploadedFile[];
  hint: string;
  label: string;
  /** Lets the user add several files; new ones are appended to the list. */
  multiple?: boolean;
  onFilesChange: (files: UploadedFile[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept,
  files,
  hint,
  label,
  multiple = false,
  onFilesChange,
}: FileUploadProps) => {
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = useCallback(
    (incoming: FileList | null) => {
      if (!incoming || incoming.length === 0) return;
      const toUploaded = (file: File): UploadedFile => ({ file, name: file.name, size: file.size, type: file.type });
      if (multiple) {
        onFilesChange([...files, ...Array.from(incoming).map(toUploaded)]);
      } else {
        onFilesChange([toUploaded(incoming[0])]);
      }
    },
    [files, multiple, onFilesChange],
  );

  const removeFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="file-upload">
      <label className="file-upload__label">{label}</label>
      {(multiple || files.length === 0) && <div
        className={`file-upload__dropzone ${dragActive ? 'file-upload__dropzone--active' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          className="file-upload__input"
          onChange={(e) => {
            handleFiles(e.target.files);
            // Reset so picking the same file again still fires onChange.
            e.target.value = '';
          }}
          id={`file-${label}`}
        />
        <label htmlFor={`file-${label}`} className="file-upload__content">
          <div className="file-upload__icon">
            <Upload size={28} strokeWidth={1.5} />
          </div>
          <p className="file-upload__text">
            {multiple ? 'Arrastra los archivos aquí o' : 'Arrastra tu archivo aquí o'} <span>selecciona</span>
          </p>
          <p className="file-upload__hint">{hint}</p>
        </label>
      </div>}

      {files.length > 0 && (
        <ul className="file-upload__list">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="file-upload__file">
              <div className="file-upload__file-info">
                <FileText size={18} />
                <span className="file-upload__file-name">{f.name}</span>
                <span className="file-upload__file-size">
                  {formatSize(f.size)}
                </span>
              </div>
              <div className="file-upload__file-actions">
                <CheckCircle2
                  size={16}
                  className="file-upload__file-check"
                />
                <button
                  onClick={() => removeFile(i)}
                  className="file-upload__file-remove"
                  aria-label={`Eliminar ${f.name}`}
                >
                  <X size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
