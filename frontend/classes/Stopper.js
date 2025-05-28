const lapStartTimes = new Map();

export function recordLap(driverName) {
    const now = Date.now();

    if (!lapStartTimes.has(driverName)) {
        lapStartTimes.set(driverName, now);
        return null;
    }

    const lastTime = lapStartTimes.get(driverName);
    const lapTime = (now - lastTime) / 1000;
    lapStartTimes.set(driverName, now);

    return lapTime;
}

export function resetStopper() {
    lapStartTimes.clear();
} 