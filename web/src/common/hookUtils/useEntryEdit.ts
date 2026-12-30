import { useState } from 'react';
import { useFetcher, useNavigate } from 'react-router';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { usePendingImages } from '@hooks/usePendingImages';
import { MULTIPART_CONTENT_TYPE } from '@services/entryImageService/entryImageService';
import { createFormData } from '@utils/formDataUtils';
import { prepareUpload } from '@utils/pendingImageUtils';

const BACK = -1;

type SaveOptions = {
  // Whether the fields are as saved: with no new images either, Save just closes.
  isUnchanged: boolean;
};

// The write behind every section's Edit panel: one Save sends the fields and the newly picked images together, and
// the panel closes once both are in. After a failure it stays open, with the images still picked.
export function useEntryEdit<Entry>() {
  const fetcher = useFetcher<JSONResponseUtil<Entry>>();
  const navigate = useNavigate();
  const pendingImages = usePendingImages();
  const [isPreparing, setIsPreparing] = useState(false);

  const close = () => void navigate(BACK);

  useCloseOnSuccess(fetcher, close);

  const save = async (fields: Record<string, unknown>, { isUnchanged }: SaveOptions) => {
    const hasNewImages = pendingImages.images.length > 0;

    if (isUnchanged && !hasNewImages) {
      close();

      return;
    }

    setIsPreparing(true);

    const body = await prepareUpload(pendingImages.images);

    setIsPreparing(false);
    createFormData(fields).forEach((value, key) => body.append(key, value));

    await fetcher.submit(body, { method: HttpVerbsUtil.PATCH, encType: MULTIPART_CONTENT_TYPE });
  };

  return {
    fetcher,
    pendingImages,
    isSubmitting: isPreparing || fetcher.state !== 'idle',
    failure: fetcher.data?.success === false ? fetcher.data.error : undefined,
    close,
    save,
  };
}
