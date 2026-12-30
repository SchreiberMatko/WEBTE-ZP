import { useRef, useState, useEffect, type RefObject } from 'react';
import html2canvas from 'html2canvas';

const fontDataUrlCache = new Map<string, string>();

function blobToDataUrl(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result);
            } else {
                reject(new Error('Could not convert font to data URL.'));
            }
        };

        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

async function getFontDataUrl(fontUrl: string): Promise<string> {
    const cached = fontDataUrlCache.get(fontUrl);

    if (cached) return cached;

    const response = await fetch(fontUrl);

    if (!response.ok) {
        throw new Error(`Could not load font: ${fontUrl}`);
    }

    const dataUrl = await blobToDataUrl(await response.blob());

    fontDataUrlCache.set(fontUrl, dataUrl);

    return dataUrl;
}

async function copyCssRule(
    rule: CSSRule,
    stylesheetUrl: string | null
): Promise<string> {
    if (rule.type !== CSSRule.FONT_FACE_RULE) {
        return rule.cssText;
    }

    const fontRule = rule as CSSFontFaceRule;
    const src = fontRule.style.getPropertyValue('src');
    const match = src.match(/url\((['"]?)(.*?)\1\)/i);

    if (!match?.[2]) return rule.cssText;

    const fontUrl = new URL(
        match[2],
        stylesheetUrl ?? document.baseURI
    ).href;

    try {
        const dataUrl = await getFontDataUrl(fontUrl);

        return rule.cssText.replace(
            /src\s*:\s*[^;]+;/i,
            `src: url("${dataUrl}");`
        );
    } catch (error) {
        console.warn('Could not embed font for recording:', fontUrl, error);
        return '';
    }
}

async function captureScreenshot(
    element: HTMLElement
): Promise<HTMLCanvasElement> {
    await document.fonts.ready;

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

        onclone: async clonedDocument => {
            clonedDocument
                .querySelectorAll('link[rel="stylesheet"], link[as="style"]')
                .forEach(link => link.remove());

            const cssRules = Array.from(document.styleSheets).flatMap(sheet => {
                try {
                    return Array.from(sheet.cssRules).map(rule =>
                        copyCssRule(rule, sheet.href)
                    );
                } catch {
                    return [];
                }
            });

            const copiedStyles = (await Promise.all(cssRules)).join('\n');

            const styleElement = clonedDocument.createElement('style');
            styleElement.textContent = copiedStyles;
            clonedDocument.head.appendChild(styleElement);

            await Promise.all([
                clonedDocument.fonts.load('16px Roboto'),
                clonedDocument.fonts.load('16px "LexendZetta"'),
            ]);

            await clonedDocument.fonts.ready;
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
    const isStoppingRef = useRef(false);
    const isStartingRef = useRef(false);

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

        if (
            !element ||
            isRecording ||
            isStartingRef.current ||
            isStoppingRef.current ||
            mediaRecorderRef.current?.state === 'recording'
        ) {
            return;
        }

        if (
            !('MediaRecorder' in window) ||
            !HTMLCanvasElement.prototype.captureStream
        ) {
            alert('Video recording is not supported in this browser.');
            return;
        }

        isStartingRef.current = true;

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
                isStoppingRef.current = false;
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

            isStoppingRef.current = false;
            recorder.start();

            setIsRecording(true);
        } catch (error) {
            console.error('Recording failed:', error);
            alert('Could not start recording.');
        } finally {
        isStartingRef.current = false;
    }

    }

    function updateRecording() {
        if (
            isStoppingRef.current ||
            mediaRecorderRef.current?.state !== 'recording'
        ) {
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

                if (
                    !isStoppingRef.current &&
                    mediaRecorderRef.current?.state === 'recording'
                ) {
                    lastFrameTimeRef.current = performance.now();
                    void captureFrame();
                }
            }, frameInterval - elapsed);
        }
    }

    async function stopRecording() {
        if (isStoppingRef.current) return;

        isStoppingRef.current = true;

        if (pendingFrameTimeoutRef.current !== null) {
            window.clearTimeout(pendingFrameTimeoutRef.current);
            pendingFrameTimeoutRef.current = null;
        }

        const recorder = mediaRecorderRef.current;

        if (recorder?.state === 'recording') {
            // Wait for any frame that is already being captured.
            while (isCapturingFrameRef.current) {
                await new Promise<void>(resolve =>
                    window.setTimeout(resolve, 10)
                );
            }

            // Capture the final game state.
            await captureFrame();

            // Give the video stream time to include the final frame.
            await new Promise<void>(resolve =>
                window.setTimeout(resolve, 150)
            );

            if (recorder.state === 'recording') {
                recorder.stop();
            }
        } else {
            isStoppingRef.current = false;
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