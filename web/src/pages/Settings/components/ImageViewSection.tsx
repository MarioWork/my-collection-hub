import { List, ListTree } from 'lucide-react';
import type { SegmentedOption } from '@components/SegmentedToggle';
import SegmentedToggle from '@components/SegmentedToggle';
import { useLocalStorage } from '@hooks/useLocalStorage';
import { ImageViewUtil } from '@app-types/utility';
import { DEFAULT_IMAGE_VIEW, IMAGE_VIEW_STORAGE_KEY } from '@utils/layoutUtils';
import SettingsSection from './SettingsSection';

const IMAGE_OPTIONS: SegmentedOption<ImageViewUtil>[] = [
  { value: ImageViewUtil.ENTRIES, label: 'By entry', icon: ListTree },
  { value: ImageViewUtil.IMAGES, label: 'All images', icon: List },
];

const IMAGE_VIEW_LABEL = 'Images page';

// How the Images page opens. It spans every section, so it stays here; each section's own lists are set on its
// Configurations page. The same saved choice as the page's view menu, so changing either changes both.
function ImageViewSection() {
  const [imageView, setImageView] = useLocalStorage<ImageViewUtil>(IMAGE_VIEW_STORAGE_KEY, DEFAULT_IMAGE_VIEW);

  return (
    <SettingsSection
      title="Layouts"
      description="How the Images page opens on this device. Each section's lists are set on its Configurations page."
    >
      <div className="flex flex-col gap-2">
        {/* Visible title; the toggle group carries the same name for assistive tech. */}
        <p className="text-sm font-medium">{IMAGE_VIEW_LABEL}</p>
        <SegmentedToggle label={IMAGE_VIEW_LABEL} options={IMAGE_OPTIONS} value={imageView} onChange={setImageView} />
      </div>
    </SettingsSection>
  );
}

export default ImageViewSection;
