import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FileUpload } from './file-upload';
import type { UploadedFile } from '../../types';

const makeFile = (name: string, size = 1024, type = 'application/pdf'): File =>
  new File(['content'], name, { type, lastModified: Date.now() });

const makeUploadedFile = (name: string, size = 1024): UploadedFile => ({
  file: makeFile(name, size),
  name,
  size,
  type: 'application/pdf',
});

describe('FileUpload', () => {
  const defaultProps = {
    accept: '.pdf,.docx',
    hint: 'PDF o DOCX — máx. 10 MB',
    label: 'Currículum Vitae',
    files: [],
    onFilesChange: vi.fn(),
  };

  it('renders the label', () => {
    render(<FileUpload {...defaultProps} />);
    expect(screen.getByText('Currículum Vitae')).toBeInTheDocument();
  });

  it('renders the hint text in the dropzone', () => {
    render(<FileUpload {...defaultProps} />);
    expect(screen.getByText('PDF o DOCX — máx. 10 MB')).toBeInTheDocument();
  });

  it('shows the dropzone when no files are selected', () => {
    render(<FileUpload {...defaultProps} />);
    expect(screen.getByText(/Arrastra tu archivo/)).toBeInTheDocument();
  });

  it('hides the dropzone when a file is selected', () => {
    render(<FileUpload {...defaultProps} files={[makeUploadedFile('cv.pdf')]} />);
    expect(screen.queryByText(/Arrastra tu archivo/)).not.toBeInTheDocument();
  });

  it('renders the file name when a file is present', () => {
    render(<FileUpload {...defaultProps} files={[makeUploadedFile('cv.pdf')]} />);
    expect(screen.getByText('cv.pdf')).toBeInTheDocument();
  });

  it('formats file size in KB', () => {
    render(<FileUpload {...defaultProps} files={[makeUploadedFile('cv.pdf', 2048)]} />);
    expect(screen.getByText('2.0 KB')).toBeInTheDocument();
  });

  it('formats file size in MB', () => {
    render(<FileUpload {...defaultProps} files={[makeUploadedFile('cv.pdf', 2 * 1024 * 1024)]} />);
    expect(screen.getByText('2.0 MB')).toBeInTheDocument();
  });

  it('formats file size in bytes when < 1024', () => {
    render(<FileUpload {...defaultProps} files={[makeUploadedFile('cv.pdf', 500)]} />);
    expect(screen.getByText('500 B')).toBeInTheDocument();
  });

  it('calls onFilesChange with the selected file', async () => {
    const onFilesChange = vi.fn();
    const { container } = render(<FileUpload {...defaultProps} onFilesChange={onFilesChange} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = makeFile('cv.pdf');
    await userEvent.upload(input, file);
    expect(onFilesChange).toHaveBeenCalledWith([
      expect.objectContaining({ name: 'cv.pdf' }),
    ]);
  });

  it('only passes the first file when multiple files are dropped', async () => {
    const onFilesChange = vi.fn();
    const { container } = render(<FileUpload {...defaultProps} onFilesChange={onFilesChange} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const files = [makeFile('cv1.pdf'), makeFile('cv2.pdf')];
    await userEvent.upload(input, files);
    expect(onFilesChange).toHaveBeenCalledWith([
      expect.objectContaining({ name: 'cv1.pdf' }),
    ]);
    expect(onFilesChange.mock.calls[0][0]).toHaveLength(1);
  });

  it('calls onFilesChange with empty array when remove button is clicked', async () => {
    const onFilesChange = vi.fn();
    render(
      <FileUpload
        {...defaultProps}
        files={[makeUploadedFile('cv.pdf')]}
        onFilesChange={onFilesChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar cv.pdf' }));
    expect(onFilesChange).toHaveBeenCalledWith([]);
  });

  it('applies drag-active class during drag over', () => {
    render(<FileUpload {...defaultProps} />);
    const dropzone = screen.getByText(/Arrastra tu archivo/).closest('.file-upload__dropzone')!;
    fireEvent.dragOver(dropzone);
    expect(dropzone).toHaveClass('file-upload__dropzone--active');
  });

  it('removes drag-active class on drag leave', () => {
    render(<FileUpload {...defaultProps} />);
    const dropzone = screen.getByText(/Arrastra tu archivo/).closest('.file-upload__dropzone')!;
    fireEvent.dragOver(dropzone);
    fireEvent.dragLeave(dropzone);
    expect(dropzone).not.toHaveClass('file-upload__dropzone--active');
  });
});

describe('FileUpload (multiple)', () => {
  const props = {
    accept: '.pdf,.docx',
    hint: 'hasta 20 archivos',
    label: 'CVs de candidatos',
    multiple: true,
  };

  it('appends new files to the existing ones', () => {
    const onFilesChange = vi.fn();
    const existing = [makeUploadedFile('ana.pdf')];
    const { container } = render(<FileUpload {...props} files={existing} onFilesChange={onFilesChange} />);

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [makeFile('luis.pdf'), makeFile('marta.pdf')] } });

    const names = onFilesChange.mock.calls[0][0].map((f: UploadedFile) => f.name);
    expect(names).toEqual(['ana.pdf', 'luis.pdf', 'marta.pdf']);
  });

  it('keeps the dropzone visible when files are already selected', () => {
    render(<FileUpload {...props} files={[makeUploadedFile('ana.pdf')]} onFilesChange={vi.fn()} />);
    expect(screen.getByText(/Arrastra los archivos/)).toBeInTheDocument();
  });
});
