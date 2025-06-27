import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import RaceSession from './RaceSession.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '../data/sessions.json');

class SaveState {
    constructor() {
        this.sessions = new Map();
        this.currentSessionId = null;
        this.initializeFromFile();
    }

    async initializeFromFile() {
        try {
            const data = await fs.readFile(DATA_FILE, 'utf8');
            const jsonData = JSON.parse(data);
            
            // Convert array back to Map of RaceSession instances
            jsonData.sessions.forEach(sessionData => {
                const session = new RaceSession(
                    sessionData.sessionId, 
                    sessionData.sessionName,
                    sessionData.sessionType || 'Practice',
                    sessionData.duration || 1800
                );
                
                // Restore drivers
                sessionData.drivers.forEach(driver => {
                    session.drivers.set(driver.name, driver.carNumber);
                    
                    // Restore laps if available
                    if (driver.laps && Array.isArray(driver.laps)) {
                        session.laps.set(driver.name, [...driver.laps]);
                    }
                });
                
                // Update available cars based on used car numbers
                const usedCars = Array.from(session.drivers.values());
                session.availableCars = Array.from({ length: 8 }, (_, i) => i + 1)
                    .filter(carNum => !usedCars.includes(carNum));
                
                this.sessions.set(sessionData.sessionId, session);
            });
            
            this.currentSessionId = jsonData.currentSession;
        } catch (error) {
            // If file doesn't exist, create it with default structure
            if (error.code === 'ENOENT') {
                await this.saveToFile();
            } else {
                console.error('Error reading sessions file:', error);
            }
        }
    }

    async saveToFile() {
        try {
            const data = {
                sessions: Array.from(this.sessions.values()).map(session => session.toJSON()),
                currentSession: this.currentSessionId,
                lastUpdated: new Date().toISOString()
            };
            
            await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('Error saving sessions to file:', error);
        }
    }

    async saveSession(session) {
        this.sessions.set(session.sessionId, session);
        await this.saveToFile();
    }

    async removeSession(sessionId) {
        this.sessions.delete(sessionId);
        if (this.currentSessionId === sessionId) {
            this.currentSessionId = null;
        }
        await this.saveToFile();
    }

    getCurrentSession() {
        return this.sessions.get(this.currentSessionId);
    }

    async setCurrentSession(sessionId) {
        if (!this.sessions.has(sessionId)) {
            return false;
        }
        this.currentSessionId = sessionId;
        await this.saveToFile();
        return true;
    }

    getAllSessions() {
        return Array.from(this.sessions.values()).map(session => {
            const sessionData = session.toJSON();
            sessionData.isCurrent = session.sessionId === this.currentSessionId;
            return sessionData;
        });
    }

    // Get sessions that are NOT marked as safe (green flag) for Front Desk
    getFrontDeskSessions() {
        return Array.from(this.sessions.values())
            .filter(session => session.flagColor !== "green")
            .map(session => {
                const sessionData = session.toJSON();
                sessionData.isCurrent = session.sessionId === this.currentSessionId;
                return sessionData;
            });
    }

    // ########### Freds addition ########################
    getFirstSession() {
        const sessionsArray = Array.from(this.sessions.values());
        return sessionsArray.length > 0 ? sessionsArray[0] : null;
    }

    async deleteFirstSessionIfActive() {
        const firstSession = this.getFirstSession();
        if (firstSession && firstSession.canBeDeleted()) {
            await this.removeSession(firstSession.sessionId);
            return true;
        }
        return false;
    }

    async removeFirstSession() {
        const firstSession = this.getFirstSession();
        if (firstSession) {
            await this.removeSession(firstSession.sessionId);
            return true;
        }
        return false;
    }

    getFirstSessionFlagColor() {
        const firstSession = this.getFirstSession();
        return firstSession ? firstSession.getFlagColor() : null;
    }

    async changeFirstSessionFlagColor(color) {
        const firstSession = this.getFirstSession();
        if (firstSession) {
            firstSession.setFlagColor(color);
            await this.saveSession(firstSession);
            return true;
        }
        return false;
    }

    async activateFirstSessionRace() {
        const firstSession = this.getFirstSession();
        if (firstSession) {
            firstSession.activateRace();
            await this.saveSession(firstSession);
            return true;
        }
        return false;
    }

    getNextRaceSession() {
        // Convert sessions to array
        const sessionsArray = Array.from(this.sessions.values());
        
        // Find the current active session
        const currentSessionIndex = sessionsArray.findIndex(session => session.flagColor === "green");

        
        
        // If there's no active session, return the first session
        if (currentSessionIndex === -1) {
            return sessionsArray[0] || null;
        }
        
        // Return the next session after the current one
        return sessionsArray[currentSessionIndex + 1] || null;
    }
    getFirstSessionActiveStatus() {
        const firstSession = this.getFirstSession();
        return firstSession ? firstSession.isCurrentlyActive() : false;
}
}

export default SaveState; 
