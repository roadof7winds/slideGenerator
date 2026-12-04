import { useLayoutEffect, useRef, useState } from 'react';
import { SLIDE_H, SLIDE_W } from '../config/slide';
import s from './ScaledSlide.module.scss';

// Показывает слайд 1080×1350 уменьшенным под ширину контейнера
export function ScaledSlide({ children, className }) {
  const frameRef = useRef(null);
  const [scale, setScale] = useState(0);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const update = () => setScale(frame.clientWidth / SLIDE_W);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frameRef} className={`${s.frame} ${className ?? ''}`}>
      <div
        className={s.inner}
        style={{ width: SLIDE_W, height: SLIDE_H, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  );
}
