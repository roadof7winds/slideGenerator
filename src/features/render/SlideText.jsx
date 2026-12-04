import { isAccentLine } from '../editor/parseSlides';
import s from './Slide.module.scss';

function Line({ segments, index, type }) {
  const accentLine = isAccentLine(segments);
  const role = type === 'cover' ? (index === 0 ? s.title : s.subtitle) : s.line;

  return (
    <p className={`${role} ${accentLine ? s.accentLine : ''}`} data-shrink={accentLine || undefined}>
      {segments.map((seg, i) =>
        seg.accent ? (
          <span key={i} className={s.accent}>
            {seg.text}
          </span>
        ) : (
          seg.text
        ),
      )}
    </p>
  );
}

export function SlideText({ block }) {
  return block.lines.map((segments, i) => <Line key={i} segments={segments} index={i} type={block.type} />);
}
