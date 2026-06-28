import crypto from "crypto";

export const generateRawToken = () => crypto.randomBytes(32).toString("hex");
export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
export const addMinutes = (minutes) => new Date(Date.now() + minutes * 60 * 1000);
export const addDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
