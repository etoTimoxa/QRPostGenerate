import { useState, useCallback, useRef } from 'react';
import { DEFAULT_POSTER, HISTORY_KEY, MAX_HISTORY } from '../constants';

export function usePosterGenerator() {
  const [poster, setPoster] = useState({ ...DEFAULT_POSTER });
  const [batchPosters, setBatchPosters] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  const logoRef = useRef(null);

  const updatePoster = useCallback((updates) => {
    setPoster((prev) => {
      const next = { ...prev, ...updates };
      const style = next.style;

      if (updates.primaryColor !== undefined && style === 'bold') {
        next.backgroundColor = updates.primaryColor;
      }
      if (updates.style === 'bold') {
        next.backgroundColor = next.primaryColor;
      }
      if (updates.style && updates.style !== 'bold') {
        next.backgroundColor = '#ffffff';
      }

      if (
        updates.title !== undefined ||
        updates.subtitle !== undefined ||
        updates.style !== undefined ||
        updates.primaryColor !== undefined
      ) {
        next.activeTemplateId = null;
      }
      return next;
    });
    setError(null);
  }, []);

  const applyTemplate = useCallback((template) => {
    setPoster((prev) => {
      const style = template.style;
      const primaryColor = template.primaryColor;
      return {
        ...prev,
        activeTemplateId: template.id,
        title: template.title,
        subtitle: template.subtitle,
        style,
        primaryColor,
        backgroundColor: style === 'bold' ? primaryColor : '#ffffff',
        qrSizePercent: template.qrSizePercent ?? prev.qrSizePercent,
      };
    });
    setError(null);
  }, []);

  const setLogo = useCallback(async (file) => {
    if (!file) {
      logoRef.current = null;
      updatePoster({ logoFile: null, logoPreview: null });
      return;
    }

    logoRef.current = file;
    const preview = URL.createObjectURL(file);
    updatePoster({ logoFile: file, logoPreview: preview });

    try {
      const formData = new FormData();
      formData.append('logo', file);
      const res = await fetch('/api/logo/validate', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.needs_crop) {
        setError('Логотип не квадратный — рекомендуем обрезать до квадрата');
      } else if (data.warning) {
        setError(data.warning);
      }
    } catch {
      // validation optional
    }
  }, [updatePoster]);

  const buildFormData = useCallback((posterData) => {
    const formData = new FormData();
    formData.append('url', posterData.url);
    formData.append('size', posterData.size);
    formData.append('orientation', posterData.orientation);
    formData.append('title', posterData.title);
    formData.append('subtitle', posterData.subtitle);
    formData.append('style', posterData.style);
    formData.append('primary_color', posterData.primaryColor);
    formData.append('background_color', posterData.backgroundColor);
    formData.append('logo_position', posterData.logoPosition);
    formData.append('qr_size_percent', String(posterData.qrSizePercent));
    formData.append('logo_in_qr', String(posterData.logoInQR));

    if (posterData.logoFile) {
      formData.append('logo', posterData.logoFile);
    }
    return formData;
  }, []);

  const saveToHistory = useCallback((posterData, thumbnail) => {
    try {
      const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      const entry = {
        id: Date.now(),
        url: posterData.url,
        title: posterData.title,
        subtitle: posterData.subtitle,
        style: posterData.style,
        size: posterData.size,
        orientation: posterData.orientation,
        primaryColor: posterData.primaryColor,
        qrSizePercent: posterData.qrSizePercent,
        thumbnail,
        date: new Date().toISOString(),
      };
      const updated = [entry, ...history].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // localStorage unavailable
    }
  }, []);

  const generatePDF = useCallback(async (posterData = poster) => {
    setIsGenerating(true);
    setError(null);
    try {
      const formData = buildFormData(posterData);
      const res = await fetch('/api/generate-poster', { method: 'POST', body: formData });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Ошибка генерации');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poster-${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      saveToHistory(posterData, null);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setIsGenerating(false);
    }
  }, [poster, buildFormData, saveToHistory]);

  const generateBatch = useCallback(async (format = 'pdf') => {
    setIsGenerating(true);
    setError(null);
    try {
      const allPosters = batchPosters.length > 0 ? batchPosters : [poster];
      const formData = new FormData();
      formData.append('format', format);
      formData.append(
        'posters',
        JSON.stringify(
          allPosters.map(({ logoFile, logoPreview, ...rest }) => rest)
        )
      );

      allPosters.forEach((p, i) => {
        if (p.logoFile) {
          formData.append(`logo_${i}`, p.logoFile);
        }
      });

      const res = await fetch('/api/generate-batch', { method: 'POST', body: formData });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Ошибка пакетной генерации');
      }

      const blob = await res.blob();
      const ext = format === 'zip' ? 'zip' : 'pdf';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `posters-${Date.now()}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  }, [batchPosters, poster]);

  const addBatchPoster = useCallback(() => {
    if (batchPosters.length >= 9) return;
    setBatchPosters((prev) => [...prev, { ...poster, url: '' }]);
  }, [batchPosters.length, poster]);

  const updateBatchPoster = useCallback((index, updates) => {
    setBatchPosters((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...updates } : p))
    );
  }, []);

  const removeBatchPoster = useCallback((index) => {
    setBatchPosters((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const loadFromHistory = useCallback((entry) => {
    setPoster((prev) => ({
      ...prev,
      url: entry.url,
      title: entry.title || '',
      subtitle: entry.subtitle || '',
      style: entry.style || 'classic',
      size: entry.size || 'a4',
      orientation: entry.orientation || 'portrait',
      primaryColor: entry.primaryColor || '#1a365d',
      qrSizePercent: entry.qrSizePercent || 50,
    }));
  }, []);

  return {
    poster,
    updatePoster,
    applyTemplate,
    setLogo,
    generatePDF,
    generateBatch,
    batchPosters,
    addBatchPoster,
    updateBatchPoster,
    removeBatchPoster,
    isGenerating,
    error,
    setError,
    loadFromHistory,
    buildFormData,
  };
}
