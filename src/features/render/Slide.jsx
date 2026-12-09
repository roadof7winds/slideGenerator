import { forwardRef, useEffect, useMemo } from 'react';
import { LAYOUTS, META_ZONE, SAFE_X, SLIDE_W, TEXT_COLORS } from '../../config/slide';
import { useFonts } from '../fonts/FontsContext';
import { metaOverlayStyle, textOverlayStyle } from './overlay';
import { useSizeSync } from './SizeSync';
import { SlideText } from './SlideText';
import { textColorFor } from './tone';
import { useFitText } from './useFitText';
import s from './Slide.module.scss';

const textRect = (top, height, xOffset = 0) => ({
  x: SAFE_X + xOffset,
  y: top,
  w: SLIDE_W - SAFE_X * 2,
  h: height,
});

// Слайд в натуральную величину 1080×1350 — он же уходит в PNG
export const Slide = forwardRef(function Slide({ block, meta, index, total, settings }, ref) {
  const { status } = useFonts();
  const layout = LAYOUTS[block.type];
  const isCover = block.type === 'cover';
  const contentKey = useMemo(
    () => `${status}|${block.type}|${JSON.stringify(block.lines)}|${isCover ? `${settings.coverPositionX}|${settings.coverPositionY}` : ''}`,
    [status, block, isCover, settings.coverPositionX, settings.coverPositionY],
  );
  const { cap, report } = useSizeSync();
  const fitLayout = isCover ? { ...layout, max: settings.coverFontSize } : layout;
  const { zoneRef, contentRef, fontSize, natural, box: fitBox } = useFitText(
    fitLayout,
    contentKey,
    isCover ? null : cap,
    settings.paraGap,
  );
  const box = fitBox ?? { top: layout.top, height: layout.bottom - layout.top };

  useEffect(() => {
    if (natural && !isCover) report(meta.id, natural);
  }, [isCover, natural, meta.id, report]);

  const { photo, posX, posY, zoom } = meta;
  const nick = settings.showNick ? settings.nick.trim() : '';
  const showNumber = settings.showNumbers && !isCover;
  const showMeta = showNumber || Boolean(nick);

  const autoColor = useMemo(
    () => textColorFor(meta, textRect(box.top, box.height, isCover ? settings.coverPositionX : 0), settings.emptyBg),
    [meta, box.top, box.height, isCover, settings.coverPositionX, settings.emptyBg],
  );
  const textColor = meta.tone === 'auto' ? autoColor : meta.tone;

  const metaColor = useMemo(() => {
    if (meta.tone !== 'auto') return meta.tone;
    return textColorFor(meta, textRect(META_ZONE.top, META_ZONE.bottom - META_ZONE.top), settings.emptyBg);
  }, [meta, settings.emptyBg]);

  return (
    <div
      ref={ref}
      className={s.slide}
      style={{
        background: settings.emptyBg === 'white' ? '#ffffff' : '#000000',
        '--accent': settings.accent,
      }}
    >
      {photo && (
        <>
          <img
            className={s.photo}
            src={photo.url}
            alt=""
            style={{
              objectPosition: `${posX}% ${posY}%`,
              transform: `scale(${zoom / 100})`,
              transformOrigin: `${posX}% ${posY}%`,
            }}
          />
          <div className={s.overlay} style={textOverlayStyle(block.type, textColor, settings.overlay, box)} />
          {showMeta && <div className={s.overlay} style={metaOverlayStyle(metaColor, settings.overlay)} />}
        </>
      )}

      {showMeta && (
        <div className={s.meta} style={{ color: TEXT_COLORS[metaColor] }}>
          <span>{nick}</span>
          <span>{showNumber ? `${index + 1}/${total}` : ''}</span>
        </div>
      )}

      <div
        ref={zoneRef}
        className={`${s.zone} ${s[block.type]}`}
        style={{
          top: layout.top + (isCover ? settings.coverPositionY : 0),
          height: layout.bottom - layout.top,
          ...(isCover && {
            left: SAFE_X + settings.coverPositionX,
            right: SAFE_X - settings.coverPositionX,
          }),
          fontSize,
          '--para-gap': `${fontSize * settings.paraGap}px`,
          color: TEXT_COLORS[textColor],
        }}
        data-text-color={textColor}
      >
        <div ref={contentRef} className={s.content}>
          <SlideText block={block} />
        </div>
      </div>
    </div>
  );
});
