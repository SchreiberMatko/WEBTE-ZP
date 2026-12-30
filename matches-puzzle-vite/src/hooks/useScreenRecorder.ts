import { useRef, useState, useEffect, type RefObject } from 'react';
import html2canvas from 'html2canvas';

async function captureScreenshot(
    element: HTMLElement
): Promise<HTMLCanvasElement> {
    return html2canvas(element, {
        backgroundColor: getComputedStyle(document.body).backgroundColor,
        scale: 1,
        // A margin on the left and right, so the text does not touch the edge of the video
        x: -24,
        width: element.scrollWidth + 48,
        height: element.scrollHeight,
        // The real window, so the media queries give the copy the same layout as on the screen
        windowWidth: window.innerWidth,
        windowHeight: window.innerHeight,

        onclone: clonedDocument => {
            clonedDocument
                .querySelectorAll('link[rel="stylesheet"], link[as="style"]')
                .forEach(link => link.remove());

            const copiedStyles = Array.from(document.styleSheets)
                .flatMap(sheet => {
                    try {
                        return Array.from(sheet.cssRules).map(
                            rule => rule.cssText
                        );
                    } catch {
                        return [];
                    }
                })
                .join('\n');

            const styleElement = clonedDocument.createElement('style');
            styleElement.textContent = copiedStyles;
            clonedDocument.head.appendChild(styleElement);
        },
    });
}

export function useScreenRecorder(
    elementRef: RefObject<HTMLElement | null>
) {
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const imageDataUrlsRef = useRef<Map<string, string>>(new Map());
    const streamRef = useRef<MediaStream | null>(null);
    const isCapturingFrameRef = useRef(false);
    const lastFrameTimeRef = useRef(0);
    const pendingFrameTimeoutRef = useRef<number | null>(null);

    const [isRecording, setIsRecording] = useState(false);
    const [recordedVideo, setRecordedVideo] = useState<string | null>(null);

    async function prepareImages(element: HTMLElement) {
        const images = Array.from(element.querySelectorAll('img'));

        for (const img of images) {
            if (img.src.startsWith('data:')) continue;

            if (!img.complete || !img.naturalWidth) {
                await img.decode();
            }

            const originalSrc = img.getAttribute('src');
            const resolvedSrc = img.src;

            let dataUrl =
                imageDataUrlsRef.current.get(resolvedSrc) ??
                (originalSrc
                    ? imageDataUrlsRef.current.get(originalSrc)
                    : undefined);

            if (!dataUrl) {
                const imageCanvas = document.createElement('canvas');
                imageCanvas.width = img.naturalWidth;
                imageCanvas.height = img.naturalHeight;

                const context = imageCanvas.getContext('2d');

                if (!context) {
                    throw new Error(
                        'Could not prepare image for recording.'
                    );
                }

                context.drawImage(img, 0, 0);

                dataUrl = imageCanvas.toDataURL('image/png');

                imageDataUrlsRef.current.set(resolvedSrc, dataUrl);

                if (originalSrc) {
                    imageDataUrlsRef.current.set(originalSrc, dataUrl);
                }
            }

            img.removeAttribute('srcset');
            img.removeAttribute('loading');
            img.removeAttribute('crossorigin');

            img.src = dataUrl;

            await img.decode();
        }
    }

    async function captureFrame() {
        const element = elementRef.current;
        const canvas = canvasRef.current;

        if (!element || !canvas || isCapturingFrameRef.current) return;

        isCapturingFrameRef.current = true;

        try {
            await prepareImages(element);

            const screenshot = await captureScreenshot(element);

            const context = canvas.getContext('2d');

            if (context) {
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(
                    screenshot,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );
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

            await prepareImages(element);

            const screenshot = await captureScreenshot(element);

            const canvas = document.createElement('canvas');
            canvas.width = screenshot.width;
            canvas.height = screenshot.height;

            const context = canvas.getContext('2d');

            if (!context) return;

            context.drawImage(screenshot, 0, 0);

            canvasRef.current = canvas;

            const stream = canvas.captureStream(30);
            streamRef.current = stream;

            const mimeType = MediaRecorder.isTypeSupported(
                'video/webm;codecs=vp9'
            )
                ? 'video/webm;codecs=vp9'
                : 'video/webm';

            const recorder = new MediaRecorder(
                stream,
                MediaRecorder.isTypeSupported(mimeType)
                    ? { mimeType }
                    : undefined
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

        // If interval elapsed, create a new frame.
        if (elapsed >= frameInterval) {
            lastFrameTimeRef.current = now;
            void captureFrame();
            return;
        }

        // Otherwise, schedule a frame after the remaining time.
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