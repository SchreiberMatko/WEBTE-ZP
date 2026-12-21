//How to use:
//import: import DeviceSensors from './components/DeviceSensors.tsx';
//examples:
//just tilt: <DeviceSensors onTiltLeft={setIsTilted} />
//just shake: <DeviceSensors onShake={resetGame} />
//both: <DeviceSensors
//     onTiltLeft={setIsTilted}
//     onShake={resetGame}
// />

import { useEffect } from 'react';

// Props both callbacks are optional so we can use just one at a time
type DeviceSensorsProps = {
    onTiltLeft?: (isTilted: boolean) => void;
    onShake?: () => void;
};

// Tilt detection
function handleOrientation(
    event: DeviceOrientationEvent,
    onTiltLeft?: (isTilted: boolean) => void
) {
    if (event.gamma === null || event.beta === null) return;

    if (event.beta >= 75 && event.beta <= 105) {
        onTiltLeft?.(false);
        return;
    }
    const correctedGamma =
        event.beta > 105 ? -event.gamma : event.gamma;

    if (correctedGamma < -30) {
        onTiltLeft?.(true);
    } else if (correctedGamma > -15) {
        onTiltLeft?.(false);
    }
}

// Shake detection
function handleShake(event: DeviceMotionEvent): boolean {
    const acceleration = event.accelerationIncludingGravity;
    if (
        !acceleration ||
        acceleration.x === null ||
        acceleration.y === null ||
        acceleration.z === null
    ) return false;

    const strength = Math.hypot(
        acceleration.x,
        acceleration.y,
        acceleration.z
    );
    return strength > 25;
}

// Main component
function DeviceSensors({ onTiltLeft, onShake }: DeviceSensorsProps) {
    useEffect(() => {
        let shakeCount = 0;
        let lastShake = 0;

        const orientationListener = (event: DeviceOrientationEvent) => {
            handleOrientation(event, onTiltLeft);
        };

        const motionListener = (event: DeviceMotionEvent) => {
            const now = Date.now();

            // The second shake has to come under a second
            if (now - lastShake > 1000) {
                shakeCount = 0;
            }

            // Shaek has a 250ms cooldown to prevent double shakes
            if (now - lastShake < 250) return;

            if (handleShake(event)) {
                shakeCount++;
                lastShake = now;

                if (shakeCount === 2) {
                    onShake?.();
                    shakeCount = 0;
                    lastShake = 0;
                }
            }
        };

        // Event listeners only when needed
        if (onTiltLeft) {
            window.addEventListener('deviceorientation', orientationListener);
        }

        if (onShake) {
            window.addEventListener('devicemotion', motionListener);
        }

        return () => {
            window.removeEventListener('deviceorientation', orientationListener);
            window.removeEventListener('devicemotion', motionListener);
        };
    }, [onTiltLeft, onShake]);
    return null;
}

export default DeviceSensors;

