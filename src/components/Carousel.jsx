import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react';

export default function Carousel({ items, renderItem, reduced }) {
  const track = useRef(null);
  const pointerStart = useRef(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(false);
  const indexRef = useRef(0);

  const go = (next) => {
    if (!items.length) return;
    const target = (next + items.length) % items.length;
    indexRef.current = target;
    setIndex(target);
  };

  useEffect(() => {
    const node = track.current;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    indexRef.current = 0;
    setIndex(0);
  }, [items]);

  useEffect(() => {
    if (reduced || paused || interacting || !visible || items.length < 2) return;
    const interval = setInterval(() => {
      if (!document.hidden) go(indexRef.current + 1);
    }, 6000);
    return () => clearInterval(interval);
  }, [reduced, paused, interacting, visible, items.length]);

  const finishSwipe = (event) => {
    if (pointerStart.current === null) return;
    const distance = event.clientX - pointerStart.current;
    pointerStart.current = null;
    if (Math.abs(distance) < 45) return;
    go(index + (distance < 0 ? 1 : -1));
  };

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Projetos selecionados"
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
      }}
    >
      <div
        className="carousel-track"
        ref={track}
        tabIndex={0}
        aria-label="Deslize para explorar os projetos"
        onPointerDown={(event) => {
          if (event.target.closest('button, a')) return;
          pointerStart.current = event.clientX;
        }}
        onPointerUp={finishSwipe}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'ArrowRight') {
            event.preventDefault();
            go(index + 1);
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            go(index - 1);
          }
        }}
      >
        {items.map((item, itemIndex) => {
          let offset = itemIndex - index;
          if (offset > items.length / 2) offset -= items.length;
          if (offset < -items.length / 2) offset += items.length;
          const position = offset === 0 ? 'is-active' : offset === -1 ? 'is-prev' : offset === 1 ? 'is-next' : 'is-far';
          return (
            <div
              className={`carousel-slide ${position}`}
              style={{ '--ring-angle': `${offset * 72}deg` }}
              key={item.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${itemIndex + 1} de ${items.length}: ${item.title}`}
              aria-hidden={Math.abs(offset) > 1}
              inert={Math.abs(offset) > 1}
            >
              {renderItem(item)}
            </div>
          );
        })}
      </div>
      <div className="carousel-controls">
        <span
          className="carousel-count"
          aria-live={paused || interacting || reduced ? 'polite' : 'off'}
        >
          <b>{String(index + 1).padStart(2, '0')}</b> / {String(items.length).padStart(2, '0')}
        </span>
        <div className="carousel-dots">
          {items.map((item, itemIndex) => (
            <button
              key={item.id}
              aria-label={`Mostrar ${item.title}`}
              aria-current={index === itemIndex ? 'true' : undefined}
              onClick={() => go(itemIndex)}
            />
          ))}
        </div>
        <div className="carousel-arrows">
          <button
            className="icon-button"
            disabled={reduced}
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Reproduzir carrossel' : 'Pausar carrossel'}
            aria-pressed={paused || reduced}
          >
            {paused || reduced ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button className="icon-button" aria-label="Projeto anterior" onClick={() => go(index - 1)}>
            <ArrowLeft size={19} />
          </button>
          <button className="icon-button" aria-label="Próximo projeto" onClick={() => go(index + 1)}>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </div>
  );
}
