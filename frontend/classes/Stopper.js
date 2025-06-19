const lapStartTimes = new Map();
const firstLapTimes = new Map(); // Track when timing started for each driver

export function recordLap(driverName) {
    const now = Date.now();

    if (!lapStartTimes.has(driverName)) {
        // First time - start timing
        lapStartTimes.set(driverName, now);
        firstLapTimes.set(driverName, now);
        return null;
    }

    // Subsequent times - record lap time
    const lastTime = lapStartTimes.get(driverName);
    const lapTime = (now - lastTime) / 1000;
    lapStartTimes.set(driverName, now); // Update for next lap

    return lapTime;
}

export function isTiming(driverName) {
    return lapStartTimes.has(driverName);
}

export function getCurrentLapTime(driverName) {
    if (!lapStartTimes.has(driverName)) {
        return null;
    }
    
    // Calculate time since the last lap was recorded (for current lap)
    const lastLapTime = lapStartTimes.get(driverName);
    const currentTime = Date.now();
    return (currentTime - lastLapTime) / 1000;
}

export function resetStopper() {
    lapStartTimes.clear();
    firstLapTimes.clear();
} 