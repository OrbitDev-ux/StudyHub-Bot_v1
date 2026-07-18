import { readJSON, writeJSON } from "./storage";

export interface Warning {
  reason: string;
  moderatorId: string;
  timestamp: number;
}

type WarningsData = Record<string, Record<string, Warning[]>>;

const FILE = "warnings.json";

export function getWarnings(guildId: string, userId: string): Warning[] {
  const data = readJSON<WarningsData>(FILE, {});
  return data[guildId]?.[userId] ?? [];
}

export function addWarning(guildId: string, userId: string, warning: Warning): Warning[] {
  const data = readJSON<WarningsData>(FILE, {});
  if (!data[guildId]) data[guildId] = {};
  if (!data[guildId][userId]) data[guildId][userId] = [];
  data[guildId][userId].push(warning);
  writeJSON(FILE, data);
  return data[guildId][userId];
}

export function clearWarnings(guildId: string, userId: string) {
  const data = readJSON<WarningsData>(FILE, {});
  if (data[guildId]) {
    delete data[guildId][userId];
    writeJSON(FILE, data);
  }
}
