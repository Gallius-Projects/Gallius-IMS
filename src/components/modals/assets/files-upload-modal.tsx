import { AlertCircle, File, ImageIcon, Loader2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import axiosInstance from '../../../utils/axiosInstance';
import '../../../App.css';
import axios from 'axios';

interface AssetFilesUploadModalProps {
  assetId: number;
  assetName: string;
  previouslyAdded: Array;
  isLoading?: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  handleClose: () => void;
  fetchAssets?: () => void;
  scrollUp?: () => void;
}

export default function AssetFilesUploadModal({
  assetId,
  assetName,
  previouslyAdded,
  isLoading = false,
  setIsLoading,
  handleClose,
  fetchAssets = () => {},
  scrollUp,
}: AssetFilesUploadModalProps) {
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState([]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsLoading(true);

    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append('files', file);
      });

      const response = await axiosInstance.post(`/assets/uploadFiles/${assetId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log(response);

      handleClose();
      fetchAssets();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setFormError(err.response?.data?.message || 'Failed to add asset.');
      } else {
        setFormError('An unexpected error occurred.');
      }
      scrollUp?.();
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilesUpload = (selectedFiles: File[] | null) => {
    setFormError('');

    if (!selectedFiles) {
      return;
    }

    let filesUploaded = [...files, ...Array.from(selectedFiles)];

    if (filesUploaded.length > 10) {
      filesUploaded = filesUploaded.slice(0, 10);

      setFiles(filesUploaded);

      setFormError('You can only upload a maximum of 10 files.');
      scrollUp?.();
    } else {
      setFiles(filesUploaded);
    }
  };

  console.log(previouslyAdded);

  return (
    <form onSubmit={handleFormSubmit}>
      <div className="mb-4">
        <span className="text-xs">
          Uploading files for item: <span className="font-bold">{assetName}</span>
        </span>
      </div>
      {formError && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600 dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="mb-8">
        <button
          type="button"
          className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded border bg-blue-900 p-4 text-white"
          onClick={() => fileInputRef.current?.click()}
        >
          <span>
            <Upload className="h-10 w-10" />
          </span>
          <span>Attach Files</span>
          <p className="text-xs">Click Here to attach files</p>
          <p className="text-xs">
            Note: Only accepted files are PDF, JPEG, PNG, DOC, DOCX, XLSX, XLS
          </p>
          <p className="text-xs">Limit: Only up to 10 files can be uploaded</p>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".png,.jpg,.jpeg,.pdf,.doc,.docx"
          multiple
          onChange={(evt) => {
            handleFilesUpload(evt.target.files);
          }}
        />
      </div>

      {files.length > 0 && (
        <div className="mb-4">
          <label className="mb-4 block text-sm font-bold tracking-wider uppercase">
            Selected Files
          </label>
          <div className="grid grid-cols-4 gap-4">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex flex-col items-center justify-between gap-2 overflow-hidden rounded border p-2"
                title={file.name}
              >
                <div className="min-h-lg flex flex-col items-center justify-center gap-4">
                  {file.type === 'image/jpeg' || file.type === 'image/png' ? (
                    <ImageIcon className="h-8 w-8" />
                  ) : (
                    <File className="h-8 w-8" />
                  )}
                  <span className="block max-w-35 truncate text-xs">{file.name}</span>
                </div>

                <button
                  type="button"
                  className="cursor-pointer text-xs text-red-500 dark:text-red-400"
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {previouslyAdded?.length > 0 && (
        <div>
          <label className="mb-4 block text-sm font-bold tracking-wider uppercase">
            Previously Added
          </label>
          <div className="grid grid-cols-4 gap-4">
            {previouslyAdded.map((file, index) => (
              <div
                key={index}
                className="flex flex-col items-center justify-between gap-2 overflow-hidden rounded border p-2"
                title={file.id}
              >
                <div className="min-h-lg flex flex-col items-center justify-center gap-4">
                  {file.mimeType === 'image/jpeg' || file.mimeType === 'image/png' ? (
                    <ImageIcon className="h-8 w-8" />
                  ) : (
                    <File className="h-8 w-8" />
                  )}
                  <span className="block max-w-35 truncate text-xs">{file.originalName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Footer */}
      <div
        className="mt-4 flex items-center justify-end gap-3 pt-2"
        style={{ borderTop: 'solid 1px', borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => handleClose()}
          className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-all hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-all hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-75 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Saving...
            </>
          ) : (
            'Upload Files'
          )}
        </button>
      </div>
    </form>
  );
}
