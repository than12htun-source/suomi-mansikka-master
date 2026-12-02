'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PATHOGENS_DB } from '@/lib/data';
import { useLang } from '../../providers/LanguageProvider';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// Handles image selection/camera capture and sends photos to the server-side
// Gemini route. The API key never reaches this client component.
export function useDiagnostics({ onCameraError } = {}) {
  const { lang } = useLang();
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const blobUrlRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isCameraActive]);

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      requestRef.current?.abort();
      if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    },
    []
  );

  const setPhoto = useCallback((src, isBlob = false) => {
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    blobUrlRef.current = isBlob ? src : null;
    setSelectedImage(src);
  }, []);

  const runDiagnostics = useCallback(async (image) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setAnalysisError(null);

    try {
      const body = new FormData();
      body.append('image', image);
      body.append('language', lang);

      const response = await fetch('/api/diagnose', {
        method: 'POST',
        body,
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'analysis_failed');

      const pathogen = PATHOGENS_DB.find((item) => item.id === data.diagnosis?.pathogenId) ?? null;
      setAnalysisResult({
        detected: pathogen,
        confidence: data.diagnosis?.confidence,
        reasoning: data.diagnosis?.reasoning ?? '',
        isAi: true,
      });
    } catch (error) {
      if (error.name !== 'AbortError') setAnalysisError(error.message || 'analysis_failed');
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsAnalyzing(false);
      }
    }
  }, [lang]);

  const handleFileUpload = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';

    if (file.size > MAX_IMAGE_BYTES) {
      setAnalysisError('image_too_large');
      setAnalysisResult(null);
      return;
    }

    setPhoto(URL.createObjectURL(file), true);
    void runDiagnostics(file);
  }, [runDiagnostics, setPhoto]);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setIsCameraActive(true);
    } catch {
      onCameraError?.();
      setIsCameraActive(false);
    }
  }, [onCameraError]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsCameraActive(false);
  }, []);

  const captureCamera = useCallback(() => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setAnalysisError('camera_not_ready');
      return;
    }

    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) {
      setAnalysisError('image_processing_failed');
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        setAnalysisError('image_processing_failed');
        return;
      }
      setPhoto(URL.createObjectURL(blob), true);
      void runDiagnostics(new File([blob], 'camera-capture.png', { type: 'image/png' }));
    }, 'image/png');
    stopCamera();
  }, [runDiagnostics, setPhoto, stopCamera]);

  // Selecting a catalog thumbnail previews its locally curated information;
  // only uploaded or captured photos are sent to Gemini.
  const pickPathogen = useCallback((pathogen) => {
    requestRef.current?.abort();
    setPhoto(pathogen.img);
    setAnalysisResult({ detected: pathogen, confidence: null, reasoning: '', isAi: false });
    setAnalysisError(null);
    setIsAnalyzing(false);
  }, [setPhoto]);

  const clearImage = useCallback(() => {
    requestRef.current?.abort();
    setPhoto(null);
    setAnalysisResult(null);
    setAnalysisError(null);
    setIsAnalyzing(false);
  }, [setPhoto]);

  return {
    videoRef,
    selectedImage,
    isAnalyzing,
    analysisResult,
    analysisError,
    isCameraActive,
    startCamera,
    stopCamera,
    captureCamera,
    handleFileUpload,
    pickPathogen,
    clearImage,
  };
}
