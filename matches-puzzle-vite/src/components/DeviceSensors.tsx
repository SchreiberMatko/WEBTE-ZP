import { useEffect } from 'react';

// Props
type DeviceSensorsProps = {
    enabled: boolean;
    onTiltLeft?: (isTilted: boolean) => void;
    onShake?: () => void;
};

// iOS permission API
type SensorPermissionEvent = {
    requestPermission?: () => Promise<'granted' | 'denied'>;
};

// Request permission for iOS
export async function requestSensorPermission({
                                                  tilt = true,
                                                  shake = true,
                                              }: {
    tilt?: boolean;
    shake?: boolean;
} = {}): Promise<boolean> {
    try {
        const permissionRequests: Promise<'granted' | 'denied'>[] = [];

        // Orientation permission
        if (
            tilt &&
            typeof DeviceOrientationEvent !== 'undefined'
        ) {
            const OrientationEvent =
                DeviceOrientationEvent as unknown as SensorPermissionEvent;

            if (typeof OrientationEvent.requestPermission === 'function') {
                permissionRequests.push(
                    OrientationEvent.requestPermission()
                );
            }
        }

        // Motion permission
        if (
            shake &&
            typeof DeviceMotionEvent !== 'undefined'
        ) {
            const MotionEvent =
                DeviceMotionEvent as unknown as SensorPermissionEvent;

            if (typeof MotionEvent.requestPermission === 'function') {
                permissionRequests.push(
                    MotionEvent.requestPermission()
                );
            }
        }

        // Request both permissions together
        const results = await Promise.all(permissionRequests);

        return results.every(permission => permission === 'granted');

    } catch (error) {
        console.error('Sensor permission error:', error);
        return false;
    }
}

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
function DeviceSensors({
                           enabled,
                           onTiltLeft,
                           onShake
                       }: DeviceSensorsProps) {

    useEffect(() => {
        if (!enabled) return;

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

            // Shake has a 250ms cooldown to prevent double shakes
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
            window.addEventListener(
                'deviceorientation',
                orientationListener
            );
        }

        if (onShake) {
            window.addEventListener(
                'devicemotion',
                motionListener
            );
        }

        return () => {
            window.removeEventListener(
                'deviceorientation',
                orientationListener
            );

            window.removeEventListener(
                'devicemotion',
                motionListener
            );
        };

    }, [enabled, onTiltLeft, onShake]);

    return null;
}

export default DeviceSensors;