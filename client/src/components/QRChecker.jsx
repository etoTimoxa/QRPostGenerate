import { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export default function QRChecker({ isOpen, onClose, qrDataUrl }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    setStatus('scanning');
    setMessage('Наведите камеру на QR-код на экране');

    const startScanner = async () => {
      try {
        html5QrRef.current = new Html5Qrcode('qr-reader');
        await html5QrRef.current.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          () => {
            setStatus('success');
            setMessage('QR-код успешно прочитан!');
            stopScanner();
          },
          () => {}
        );
      } catch {
        setStatus('error');
        setMessage('Не удалось открыть камеру. Проверьте разрешения браузера.');
      }
    };

    const stopScanner = async () => {
      if (html5QrRef.current?.isScanning) {
        try {
          await html5QrRef.current.stop();
        } catch {
          // ignore
        }
      }
    };

    startScanner();
    return () => { stopScanner(); };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal qr-checker-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Проверка читаемости QR</h3>
          <button type="button" className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {qrDataUrl && (
            <div className="qr-check-preview">
              <img src={qrDataUrl} alt="QR для проверки" />
              <p>Наведите камеру телефона на QR-код ниже или на экран</p>
            </div>
          )}
          <div id="qr-reader" ref={scannerRef} style={{ width: '100%' }} />
          <div className={`check-status status-${status}`}>
            {status === 'success' && <span className="success-animation">✓</span>}
            <p>{message}</p>
            {status === 'error' && (
              <p className="check-hint">
                Попробуйте увеличить размер QR или убрать логотип
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
