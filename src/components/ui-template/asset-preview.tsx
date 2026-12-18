import { useState } from 'react';
import type { FilesFields } from '../../types/files';
import axiosInstance from '../../utils/axiosInstance';
import { EyeIcon, Loader, View } from 'lucide-react';

interface AssetImageProps {
  file: FilesFields;
  onPreview: (url: string) => void;
}

export function AssetImage({ file, onPreview }: AssetImageProps) {
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleLoadImage = async () => {
    let objectUrl = '';
    const controller = new AbortController();

    setImageUrl('');
    setIsLoading(true);
    setHasError(false);

    const load = async () => {
      try {
        const response = await axiosInstance.get(`/assets/filepreview/${file.id}`, {
          responseType: 'blob',
        });

        objectUrl = URL.createObjectURL(response.data);

        setImageUrl(objectUrl);
      } catch {
        if (!controller.signal.aborted) {
          setHasError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    load();

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  };

  if (isLoading) {
    return (
      <span className="text-xs">
        <Loader />
      </span>
    );
  }

  if (hasError) {
    return <span className="text-xs">Unable to load image.</span>;
  }

  return (
    <div onClick={() => handleLoadImage()}>
      {imageUrl ? (
        <EyeIcon className="h-6 w-6 text-blue-700" onClick={() => onPreview(imageUrl)} />
      ) : (
        <View className="h-6 w-6 text-blue-700" onClick={() => onPreview(imageUrl)} />
      )}
    </div>
  );
}
