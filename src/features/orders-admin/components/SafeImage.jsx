import React, { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export default function SafeImage({ src, alt, height = 160, borderRadius = 10 }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        style={{
          height,
          borderRadius,
          border: '1px dashed var(--border-strong)',
          background: 'var(--bg-subtle)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          color: 'var(--text-muted)',
          fontSize: 12,
          textAlign: 'center',
          padding: 12,
        }}
      >
        <ImageIcon size={22} />
        <span>{src ? 'Pratinjau gambar tidak tersedia' : 'Belum ada foto referensi dari pelanggan'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      style={{
        width: '100%',
        height,
        objectFit: 'cover',
        borderRadius,
        border: '1px solid var(--border-soft)',
        background: 'var(--bg-subtle)',
      }}
    />
  );
}
