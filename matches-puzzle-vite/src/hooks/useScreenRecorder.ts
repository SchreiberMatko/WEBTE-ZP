import { useRef, useState, useEffect, type RefObject } from 'react';
import html2canvas from 'html2canvas';

export function useScreenRecorder(
    elementRef: RefObject<HTMLElement | null>
) {
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const isCapturingFrameRef = useRef(false);
    const lastFrameTimeRef = useRef(0);
    const pendingFrameTimeoutRef = useRef<number | null>(null);

    const [isRecording, setIsRecording] = useState(false);
    const [recordedVideo, setRecordedVideo] = useState<string | null>(null);

    async function captureFrame() {
        const element = elementRef.current;
        const canvas = canvasRef.current;

        if (!element || !canvas || isCapturingFrameRef.current) return;

        isCapturingFrameRef.current = true;

        try {
            const screenshot = await html2canvas(element, {
                backgroundColor: '#ffffff',
                scale: 1,
            });

            const context = canvas.getContext('2d');

            if (context) {
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(screenshot, 0, 0, canvas.width, canvas.height);
            }
        } catch (error) {
            console.error('Screenshot failed:', error);
        } finally {
            isCapturingFrameRef.current = false;
        }
    }

    async function startRecording() {
        const element = elementRef.current;

        if (!element || isRecording) return;

        if (
            !('MediaRecorder' in window) ||
            !HTMLCanvasElement.prototype.captureStream
        ) {
            alert('Video recording is not supported in this browser.');
            return;
        }

        try {
            if (recordedVideo) {
                URL.revokeObjectURL(recordedVideo);
                setRecordedVideo(null);
            }

            const screenshot = await html2canvas(element, {
                backgroundColor: '#ffffff',
                scale: 1,
            });

            const canvas = document.createElement('canvas');
            canvas.width = screenshot.width;
            canvas.height = screenshot.height;

            const context = canvas.getContext('2d');
            if (!context) return;

            context.drawImage(screenshot, 0, 0);
            canvasRef.current = canvas;

            const stream = canvas.captureStream(30);
            streamRef.current = stream;

            const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
                ? 'video/webm;codecs=vp9'
                : 'video/webm';

            const recorder = new MediaRecorder(
                stream,
                MediaRecorder.isTypeSupported(mimeType) ? { mimeType } : undefined
            );

            recordedChunksRef.current = [];

            recorder.ondataavailable = event => {
                if (event.data.size > 0) {
                    recordedChunksRef.current.push(event.data);
                }
            };

            recorder.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, {
                    type: recorder.mimeType || 'video/webm',
                });

                setRecordedVideo(URL.createObjectURL(blob));

                stream.getTracks().forEach(track => track.stop());
                streamRef.current = null;
                canvasRef.current = null;
            };

            mediaRecorderRef.current = recorder;
            lastFrameTimeRef.current = 0;
            recorder.start();
            setIsRecording(true);
        } catch (error) {
            console.error('Recording failed:', error);
            alert('Could not start recording.');
        }
    }

    function updateRecording() {
        if (mediaRecorderRef.current?.state !== 'recording') {
            return;
        }

        const now = performance.now();
        const elapsed = now - lastFrameTimeRef.current;
        const frameInterval = 150;

        // if interval elapsed we create new frame
        if (elapsed >= frameInterval) {
            lastFrameTimeRef.current = now;
            void captureFrame();
            return;
        }

        // or we schedule one frame after time elapsed
        if (pendingFrameTimeoutRef.current === null) {
            pendingFrameTimeoutRef.current = window.setTimeout(() => {
                pendingFrameTimeoutRef.current = null;

                if (mediaRecorderRef.current?.state === 'recording') {
                    lastFrameTimeRef.current = performance.now();
                    void captureFrame();
                }
            }, frameInterval - elapsed);
        }
    }

    function stopRecording() {
        if (pendingFrameTimeoutRef.current !== null) {
            window.clearTimeout(pendingFrameTimeoutRef.current);
            pendingFrameTimeoutRef.current = null;
        }
        if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
        }

        setIsRecording(false);
    }

    useEffect(() => {
        return () => {
            if (mediaRecorderRef.current?.state === 'recording') {
                mediaRecorderRef.current.stop();
            }

            streamRef.current?.getTracks().forEach(track => track.stop());

            if (recordedVideo) {
                URL.revokeObjectURL(recordedVideo);
            }
        };
    }, [recordedVideo]);

    return {
        isRecording,
        recordedVideo,
        startRecording,
        stopRecording,
        updateRecording,
    };
}