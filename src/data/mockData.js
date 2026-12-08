export const mockMemories = [
  {
    id: "recuerdo-1",
    title: "Rosa",
    date: `${new Date().getDate()}/${new Date().getMonth() + 1}/${new Date().getFullYear()}`,
    text: "Felicidades",
    senderName: "Ana",
    favorite: false,
  },
  {
    id: "recuerdo-2",
    title: "Lirio",
    date: "10/8/2020",
    text: "Felicidades",
    senderName: "Ana",
    favorite: true,
    accent: "#F4B99A",
    image: require("../assets/flowers/Lirio-amarillo-estatico.png"),
    imageResizeMode: "contain",
    spriteSheet: require("../assets/flowers/lirio-amarillo.png"),
  },
];

function migrateLegacyPlants(user) {
  const memories = Array.isArray(user.memories) ? user.memories : [];
  for (const memory of memories) {
    if (memory && typeof memory.enHogar !== "boolean") {
      memory.enHogar = true;
    }
    if (memory?.enJardin === true) {
      memory.enHogar = false;
    }
  }
  const memoriesById = new Map(
    memories
      .filter((memory) => memory?.id != null)
      .map((memory) => [memory.id, memory]),
  );

  for (const plant of Array.isArray(user.plantedFlowers)
    ? user.plantedFlowers
    : []) {
    if (!plant || typeof plant !== "object") continue;

    const existingMemory =
      plant.id == null ? undefined : memoriesById.get(plant.id);
    if (existingMemory) {
      existingMemory.enHogar = false;
      existingMemory.enJardin = true;
      continue;
    }

    const memory = { ...plant, enHogar: false, enJardin: true };
    memories.push(memory);
    if (memory.id != null) memoriesById.set(memory.id, memory);
  }

  user.memories = memories;
  delete user.plantedFlowers;
}

const mockUsers = [
  {
    id: "usuario-demo-jose",
    username: "jose",
    email: "jose@flowersapp.com",
    password: "Flowers123",
    memories: [
      { ...mockMemories[0], enHogar: true },
      { ...mockMemories[1], enHogar: false, enJardin: true },
    ],
    avatarId: 1,
    profileDescription: "Cuidando cada recuerdo, una flor a la vez.",
  },
  {
    id: "usuario-demo-pepito",
    username: "pepito",
    email: "pepito@flowersapp.com",
    password: "Flowers123",
    memories: [],
    avatarId: 1,
    profileDescription: "Cuidando cada recuerdo, una flor a la vez.",
  },
  {
    id: "usuario-demo-xcr1s21",
    username: "xCr1s21",
    email: "xcr1s21@flowersapp.com",
    password: "Flowers123!",
    memories: [],
    avatarId: 1,
    profileDescription: "Cuidando cada recuerdo, una flor a la vez.",
  },
];

mockUsers.forEach(migrateLegacyPlants);

let currentMockUser = null;

export function getMockUsers() {
  mockUsers.forEach(migrateLegacyPlants);
  return mockUsers;
}

export function isMockUsernameAvailable(username) {
  const normalizedUsername = username.trim().toLowerCase();
  return !mockUsers.some(
    (user) => user.username.toLowerCase() === normalizedUsername,
  );
}

export function isMockEmailAvailable(email) {
  const normalizedEmail = email.trim().toLowerCase();
  return !mockUsers.some((user) => user.email === normalizedEmail);
}

export function registerMockUser({ username, email, password }) {
  if (!isMockUsernameAvailable(username)) {
    throw new Error("Ese nombre de usuario ya está registrado.");
  }
  if (!isMockEmailAvailable(email)) {
    throw new Error("Ese correo electrónico ya está registrado.");
  }

  const user = {
    id: `usuario-${Date.now()}`,
    username: username.trim(),
    email: email.trim().toLowerCase(),
    password,
    memories: [],
    avatarId: 1,
    profileDescription: "Cuidando cada recuerdo, una flor a la vez.",
  };

  mockUsers.push(user);
  currentMockUser = user;
  return user;
}

export function loginMockUser(identifier, password) {
  const normalizedIdentifier = identifier.trim().toLowerCase();
  const user = mockUsers.find(
    (candidate) =>
      candidate.username.toLowerCase() === normalizedIdentifier ||
      candidate.email === normalizedIdentifier,
  );

  if (!user || user.password !== password) {
    return null;
  }

  migrateLegacyPlants(user);
  currentMockUser = user;
  return user;
}

export function getCurrentMockUser() {
  if (currentMockUser) migrateLegacyPlants(currentMockUser);
  return currentMockUser;
}

export function setAuthenticatedUser(user) {
  if (!user || typeof user.authUid !== "string") {
    throw new Error("La API devolvió un usuario no válido.");
  }

  currentMockUser = {
    ...user,
    id: user.authUid,
    memories: [],
    avatarId: user.avatarId ?? 1,
    profileDescription:
      user.profileDescription ?? "Cuidando cada recuerdo, una flor a la vez.",
  };
  migrateLegacyPlants(currentMockUser);
  return currentMockUser;
}

export function updateCurrentMockUserProfile({
  username,
  profileDescription,
  avatarId,
}) {
  if (!currentMockUser) {
    throw new Error("No hay una sesión activa.");
  }

  if (!/^[a-zA-Z0-9._-]{3,16}$/.test(username)) {
    throw new Error("El nombre debe tener entre 3 y 16 caracteres válidos.");
  }

  const usernameTaken = mockUsers.some(
    (user) =>
      user.id !== currentMockUser.id &&
      user.username.toLowerCase() === username.toLowerCase(),
  );
  if (usernameTaken) {
    throw new Error("Ese nombre de usuario ya está registrado.");
  }

  if (
    typeof profileDescription !== "string" ||
    profileDescription.length === 0 ||
    profileDescription.length > 60
  ) {
    throw new Error("La frase debe tener entre 1 y 60 caracteres.");
  }

  if (!Number.isInteger(avatarId) || avatarId < 1 || avatarId > 6) {
    throw new Error("Selecciona un avatar válido.");
  }

  currentMockUser.username = username;
  currentMockUser.profileDescription = profileDescription;
  currentMockUser.avatarId = avatarId;
  return currentMockUser;
}

export function restoreMockUser(userId) {
  const user = mockUsers.find((candidate) => candidate.id === userId);
  if (user) migrateLegacyPlants(user);
  currentMockUser = user ?? null;
  return currentMockUser;
}

export function getCurrentMockMemories() {
  if (currentMockUser) migrateLegacyPlants(currentMockUser);
  return currentMockUser?.memories ?? [];
}

export function logoutMockUser() {
  currentMockUser = null;
}
