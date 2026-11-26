const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3001/api"
).replace(/\/+$/, "");

async function request(path, options = {}) {
  const {
    method = "GET",
    body,
    signal
  } = options;

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined
          ? { "Content-Type": "application/json" }
          : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error("Cannot connect to backend", { cause: error });
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `HTTP ${response.status}`);
  }

  if (data === null) {
    throw new Error("Invalid JSON response from backend");
  }

  return data;
}

export function getProfiles(signal) {
  return request("/profiles", { signal });
}

export function getSwipes(signal) {
  return request("/swipes", { signal });
}

export function createSwipe(profileId, type, signal) {
  return request("/swipe", {
    method: "POST",
    body: { profileId, type },
    signal
  });
}

export function deleteSwipe(swipeId, signal) {
  return request(`/swipe/${encodeURIComponent(swipeId)}`, {
    method: "DELETE",
    signal
  });
}