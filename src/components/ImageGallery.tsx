import type { MediaSlot } from '../data/portfolio';
import { MediaFrame } from './MediaFrame';

interface ImageGalleryProps {
  items: MediaSlot[];
  fullFirst?: boolean;
}

export function ImageGallery({ items, fullFirst = false }: ImageGalleryProps) {
  return (
    <div className="gallery-grid">
      {items.map((item, idx) => {
        const isFull = fullFirst && idx === 0;
        return (
          <div
            key={`${item.slotTitle}-${idx}`}
            className={isFull ? 'gallery-grid__full' : undefined}
          >
            <MediaFrame media={item} />
          </div>
        );
      })}
    </div>
  );
}
