// Sélection de fichier avec aperçu et possibilité de retirer l'image.
import { useEffect, useRef, useState } from 'react';
import { resolveAssetUrl } from '../../services/api.js';

const MAX_SIZE_MB = 5;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function ImageUploadField({
  label = 'Image',
  currentUrl,
  onChange,
  onRemove,
  error,
  hint,
  rounded = false,
  accept = ALLOWED_TYPES.join(','),
}) {
  const inputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [localError, setLocalError] = useState('');

  // Libère l'URL de prévisualisation à chaque changement de fichier.
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl]
  );

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError('Format non pris en charge (JPEG, PNG, WebP ou GIF).');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setLocalError(`Le fichier ne doit pas dépasser ${MAX_SIZE_MB} Mo.`);
      event.target.value = '';
      return;
    }

    setLocalError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    onChange?.(file);
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = '';
    setLocalError('');
    onRemove?.();
  };

  const displayedUrl = previewUrl || resolveAssetUrl(currentUrl);
  const message = error || localError;

  return (
    <div className="mb-3">
      {label && <span className="form-label d-block">{label}</span>}

      <div className={`image-upload ${rounded ? 'is-rounded' : ''}`}>
        <div className="image-upload-preview">
          {displayedUrl ? (
            <img src={displayedUrl} alt="Aperçu" />
          ) : (
            <i className="bi bi-image" aria-hidden="true" />
          )}
        </div>

        <div className="image-upload-controls">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="form-control form-control-sm"
            onChange={handleFile}
            aria-label={label}
          />
          <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
            <span className="small text-mhdp-muted">JPEG, PNG, WebP ou GIF — {MAX_SIZE_MB} Mo max.</span>
            {displayedUrl && (
              <button type="button" className="btn btn-sm btn-mhdp-ghost btn-image-remove" onClick={handleRemove}>
                <i className="bi bi-x-circle me-1" aria-hidden="true" />
                Retirer
              </button>
            )}
          </div>
        </div>
      </div>

      {message && <div className="invalid-feedback d-block">{message}</div>}
      {!message && hint && <div className="form-text">{hint}</div>}
    </div>
  );
}
