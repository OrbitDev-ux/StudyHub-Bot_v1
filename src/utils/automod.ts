import { readJSON, writeJSON } from "./storage";

type AutomodData = Record<string, { bannedWords: string[] }>;

const FILE = "automod.json";

export function getBannedWords(guildId: string): string[] {
  const data = readJSON<AutomodData>(FILE, {});
  return data[guildId]?.bannedWords ?? [];
}

export function addBannedWord(guildId: string, word: string): string[] {
  const data = readJSON<AutomodData>(FILE, {});
  if (!data[guildId]) data[guildId] = { bannedWords: [] };
  const normalized = word.trim().toLowerCase();
  if (!data[guildId].bannedWords.includes(normalized)) {
    data[guildId].bannedWords.push(normalized);
    writeJSON(FILE, data);
  }
  return data[guildId].bannedWords;
}

export function removeBannedWord(guildId: string, word: string): string[] {
  const data = readJSON<AutomodData>(FILE, {});
  if (!data[guildId]) return [];
  const normalized = word.trim().toLowerCase();
  data[guildId].bannedWords = data[guildId].bannedWords.filter((w) => w !== normalized);
  writeJSON(FILE, data);
  return data[guildId].bannedWords;
}

export function findBannedWord(guildId: string, content: string): string | null {
  const lower = content.toLowerCase();
  return getBannedWords(guildId).find((word) => lower.includes(word)) ?? null;
}
