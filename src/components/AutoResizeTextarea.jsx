import { useEffect, useRef } from 'react';
import { THEME } from '../theme.js';

// Zone de texte auto-extensible : le texte n'est jamais coupé à l'écran
export default function AutoResizeTextarea({ value, onChange, done, isBold, isUnderline, ariaLabel }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = `${ref.current.scrollHeight}px`;
    }
  }, [value]);

  const textDecorations = [
    done ? 'line-through' : '',
    isUnderline ? 'underline' : ''
  ].filter(Boolean).join(' ') || 'none';

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
      style={{
        flex: 1,
        minWidth: '180px',
        background: 'transparent',
        color: done ? THEME.inkMuted : THEME.ink,
        fontWeight: isBold ? '800' : '500',
        textDecoration: textDecorations,
        border: 'none',
        padding: '2px 0',
        fontSize: '0.93rem',
        lineHeight: '1.45',
        fontFamily: 'inherit',
        outline: 'none',
        resize: 'none',
        overflow: 'hidden'
      }}
    />
  );
}
