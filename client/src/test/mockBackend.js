import { vi } from "vitest";
import { profiles } from "../data/profiles";

let records = [];
let nextId = 1;

async function loadProfiles() {
  return profiles.map((profile) => ({ ...profile }));
}

async function loadHistory() {
  return records.map((record) => ({ ...record }));
}

async function saveSwipe(profileId, type) {
  const usedIds = new Set(records.map((record) => record.profileId));
  const current = profiles.find((profile) => !usedIds.has(profile.id));

  if (!current || current.id !== profileId) {
    throw new Error("Not the current card");
  }

  const record = {
    _id: `test-swipe-${nextId++}`,
    profileId,
    type
  };

  records.push(record);

  return { ...record };
}

async function undoSavedSwipe(id) {
  const latest = records.at(-1);

  if (!latest || latest._id !== id) {
    throw new Error("Not the latest swipe");
  }

  records.pop();

  return { undone: latest };
}

export const getProfiles = vi.fn(loadProfiles);
export const getSwipes = vi.fn(loadHistory);
export const createSwipe = vi.fn(saveSwipe);
export const deleteSwipe = vi.fn(undoSavedSwipe);

export function resetMockBackend() {
  records = [];
  nextId = 1;

  getProfiles.mockReset().mockImplementation(loadProfiles);
  getSwipes.mockReset().mockImplementation(loadHistory);
  createSwipe.mockReset().mockImplementation(saveSwipe);
  deleteSwipe.mockReset().mockImplementation(undoSavedSwipe);
}