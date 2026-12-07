import type { MediaSlot } from '../data/portfolio';

interface MediaFrameProps {
  media: MediaSlot;
  priority?: boolean;
  className?: string;
}

export function MediaFrame({ media, priority = false, className = '' }: MediaFrameProps) {
  const frameClass = media.aspect === '4x3' ? 'frame-4x3' : 'frame-16x9';

  return (
    <figure className={`media-figure ${className}`} style={{ margin: 0 }}>
      <div className={frameClass}>
        {media.src ? (
          <img
            src={media.src}
            alt={media.alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="frame-media"
          />
        ) : (
          <div className="asset-slot" aria-label={media.alt}>
            <div className="asset-slot__top">
              <span className="meta-label">
                {media.aspect === '4x3' ? '4:3 Frame' : '16:9 Canvas'}
              </span>
              <span className="draft-tag">
                {media.isMockup ? 'Mockup Slot' : 'Asset Slot'}
              </span>
            </div>
            <div className="asset-slot__center">
              <p className="asset-slot__title">{media.slotTitle}</p>
              <p className="asset-slot__hint">{media.slotHint}</p>
            </div>
            <div className="asset-slot__path">Drop files in: {media.intakeFolder}</div>
          </div>
        )}
      </div>
      {media.caption && (
        <figcaption className="meta-label" style={{ marginTop: '0.65rem' }}>
          {media.caption}
        </figcaption>
      )}
    </figure>
  );
}
