class RaceSession {
    constructor(sessionId, sessionName, sessionType = 'Practice', duration = 1800) {
        this.sessionId = sessionId;
        this.sessionName = sessionName;
        this.sessionType = sessionType; // Practice, Qualifying, Race
        this.duration = duration; // Duration in seconds
        this.flagColor = "red";
        this.isRaceActive = "inactive";
        this.drivers = new Map(); // Map of driver name to car number
        this.laps = new Map(); // Map of driver name to lap times
        this.availableCars = Array.from({ length: 8 }, (_, i) => i + 1); // Cars 1-8
    }

    addDriver(driverName, carNumber = null) {
        if (this.drivers.size >= 8) {
            throw new Error("Session is full");
        }
        if(this.drivers.has(driverName)){
            throw new Error("Driver with this name already exists.")
        }

        // If car number is provided, check if it's available
        if (carNumber !== null) {
            if (carNumber < 1 || carNumber > 8) {
                throw new Error("Car number must be between 1 and 8");
            }
            if (Array.from(this.drivers.values()).includes(carNumber)) {
                throw new Error("Car number is already taken");
            }
            // Remove the car number from available cars
            const index = this.availableCars.indexOf(carNumber);
            if (index > -1) {
                this.availableCars.splice(index, 1);
            }
        } else {
            // Auto-assign random available car
            carNumber = this.getNextAvailableCar();
            if (!carNumber) {
                throw new Error("No cars available");
            }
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

    editDriver(oldDriverName, newDriverName, newCarNumber = null) {
        // Check if the new name already exists (excluding the current driver)
        if (this.drivers.has(newDriverName) && oldDriverName !== newDriverName) {
            throw new Error("Driver with this name already exists.");
        }

        const oldCarNumber = this.drivers.get(oldDriverName);
        if (!oldCarNumber) {
            throw new Error("Driver not found in session.");
        }

        // If new car number is provided, validate it
        if (newCarNumber !== null) {
            if (newCarNumber < 1 || newCarNumber > 8) {
                throw new Error("Car number must be between 1 and 8");
            }
            if (newCarNumber !== oldCarNumber && Array.from(this.drivers.values()).includes(newCarNumber)) {
                throw new Error("Car number is already taken");
            }
        } else {
            newCarNumber = oldCarNumber; // Keep the same car number
        }

        // Update the driver name and car number
        this.drivers.delete(oldDriverName);
        this.drivers.set(newDriverName, newCarNumber);

        // Update available cars list
        if (newCarNumber !== oldCarNumber) {
            // Add old car number back to available cars
            if (!this.availableCars.includes(oldCarNumber)) {
                this.availableCars.push(oldCarNumber);
            }
            // Remove new car number from available cars
            const index = this.availableCars.indexOf(newCarNumber);
            if (index > -1) {
                this.availableCars.splice(index, 1);
            }
        }

        // Update laps if they exist
        if (this.laps.has(oldDriverName)) {
            const laps = this.laps.get(oldDriverName);
            this.laps.delete(oldDriverName);
            this.laps.set(newDriverName, laps);
        }

        return newCarNumber;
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
        if (this.availableCars.length === 0) {
            return null;
        }
        // Shuffle the available cars array for random assignment
        for (let i = this.availableCars.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.availableCars[i], this.availableCars[j]] = [this.availableCars[j], this.availableCars[i]];
        }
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

    updateSession(sessionName, sessionType, duration) {
        this.sessionName = sessionName;
        this.sessionType = sessionType;
        this.duration = duration;
    }

    toJSON() {
        return {
            sessionId: this.sessionId,
            sessionName: this.sessionName,
            sessionType: this.sessionType,
            duration: this.duration,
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
