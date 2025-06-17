class RaceSession {
    constructor(sessionId, sessionName) {
        this.sessionId = sessionId;
        this.sessionName = sessionName;
        this.flagColor = "red";
        this.isRaceActive = "inactive";
        this.drivers = new Map(); // Map of driver name to car number
        this.laps = new Map(); // Map of driver name to lap times
        this.availableCars = Array.from({ length: 8 }, (_, i) => i + 1); // Cars 1-8
    }

    addDriver(driverName) {
        if (this.drivers.size >= 8) {
            throw new Error("Session is full");
        }
        if(this.drivers.has(driverName)){
            throw new Error("Driver with this name already exists.")
        }

        const carNumber = this.getNextAvailableCar();
        if (!carNumber) {
            throw new Error("No cars available");
        }
       

        this.drivers.set(driverName, carNumber);
        return carNumber;
    }

    recordLap(driverName, lapTime) {
        if (!this.drivers.has(driverName)) {
            throw new Error("Driver not in the session");
        }

        // Initialize the laps array for the driver if not already present
        if (!this.laps.has(driverName)) {
            this.laps.set(driverName, []);
        }

        // Add the lap time
        this.laps.get(driverName).push(lapTime);
    }

    removeDriver(driverName) {
        const carNumber = this.drivers.get(driverName);
        if (carNumber) {
            this.availableCars.push(carNumber);
            this.drivers.delete(driverName);
            this.laps.delete(driverName); // Remove driver's laps as well
        }
    }

    static getNextRaceSession(sessions){
        const sessionsArray = Array.isArray(sessions) ? sessions : Array.from(sessions.values());
        
        const currentSessionIndex = sessionsArray.findIndex(session => session.isRaceActive === "active");
        
        if (currentSessionIndex === -1) {
            return sessionsArray[0] || null;
        }
        
        return sessionsArray[currentSessionIndex + 1] || null;
    }

    getNextAvailableCar() {
        return this.availableCars.shift() || null;
    }
    setFlagColor(color) {
        this.flagColor = color;
    }

    getFlagColor() {
        return this.flagColor;
    }
    // perhaps this is not neccecary using defined value prevents errors
    setRaceActive(status) {
        this.isRaceActive = status;
    }
    canBeDeleted() {
        return this.isRaceActive === "active";
    }

    // Method to activate the race
    activateRace() {
        this.isRaceActive = "active";
    }

    // Method to deactivate the race
    deactivateRace() {
        this.isRaceActive = "inactive";
    }

    getRaceActive() {
        return this.isRaceActive;
    }

    isCurrentlyActive() {
        return this.isRaceActive === "active";
    }

    toJSON() {
        return {
            sessionId: this.sessionId,
            sessionName: this.sessionName,
            flagColor: this.flagColor,
            isRaceActive: this.isRaceActive,
            drivers: Array.from(this.drivers.entries()).map(([name, car]) => {
                const laps = this.laps.get(name) || [];
                const fastestLap = laps.length > 0 ? Math.min(...laps) : null;

                return {
                    name,
                    carNumber: car,
                    laps,
                    fastestLap
                };
            })
        };
    }
}

export default RaceSession;
