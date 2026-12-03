/**
 * Browser replacement for server/db.ts, used by the static (GitHub Pages)
 * build. Vite swaps `server/routers.ts`'s `./db` import for this file, so the
 * real tRPC routers (validation, flower creation, achievements...) run
 * unchanged in the browser, persisting to localStorage instead of MySQL.
 *
 * Every export mirrors a function of server/db.ts with the same signature.
 */
import type {
  Achievement,
  CalendarEvent,
  Course,
  GardenFlower,
  InsertAchievement,
  InsertCalendarEvent,
  InsertCourse,
  InsertGardenFlower,
  InsertNote,
  InsertStudySession,
  InsertTask,
  Note,
  PublicGarden,
  StudySession,
  Task,
  User,
} from "../../../drizzle/schema";

const STORAGE_KEY = "codebloom:data:v1";
const PROFILE_KEY = "codebloom:profile";

type Tables = {
  courses: Course[];
  tasks: Task[];
  notes: Note[];
  studySessions: StudySession[];
  calendarEvents: CalendarEvent[];
  gardenFlowers: GardenFlower[];
  achievements: Achievement[];
  publicGardens: PublicGarden[];
};
type Store = { nextId: number; tables: Tables };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

function emptyStore(): Store {
  return {
    nextId: 1,
    tables: {
      courses: [],
      tasks: [],
      notes: [],
      studySessions: [],
      calendarEvents: [],
      gardenFlowers: [],
      achievements: [],
      publicGardens: [],
    },
  };
}

let cache: Store | null = null;

function load(): Store {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // JSON turns Dates into ISO strings; turn them back so pages get Dates,
    // exactly as they would from MySQL.
    cache = raw
      ? (JSON.parse(raw, (_k, v) => (typeof v === "string" && ISO_DATE.test(v) ? new Date(v) : v)) as Store)
      : emptyStore();
    cache.tables = { ...emptyStore().tables, ...cache.tables };
  } catch {
    cache = emptyStore();
  }
  return cache;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(load()));
  } catch (err) {
    console.error("[localDb] could not save", err);
  }
}

function insert<K extends keyof Tables>(table: K, row: Omit<Tables[K][number], "id">) {
  const store = load();
  const id = store.nextId++;
  (store.tables[table] as unknown[]).push({ ...row, id });
  save();
  return { insertId: id };
}

function update<K extends keyof Tables>(table: K, id: number, userId: number, data: object, touch = true) {
  const rows = load().tables[table] as Array<{ id: number; userId: number; updatedAt?: Date }>;
  const row = rows.find(r => r.id === id && r.userId === userId);
  if (!row) return;
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));
  Object.assign(row, clean, touch && "updatedAt" in row ? { updatedAt: new Date() } : {});
  save();
}

function remove<K extends keyof Tables>(table: K, id: number, userId: number) {
  const store = load();
  (store.tables[table] as Array<{ id: number; userId: number }>) = (
    store.tables[table] as Array<{ id: number; userId: number }>
  ).filter(r => !(r.id === id && r.userId === userId));
  save();
}

function mine<K extends keyof Tables>(table: K, userId: number) {
  return (load().tables[table] as Array<Tables[K][number] & { userId: number }>).filter(r => r.userId === userId);
}

const byDesc = <T,>(key: keyof T) => (a: T, b: T) =>
  new Date(b[key] as unknown as Date).getTime() - new Date(a[key] as unknown as Date).getTime();
const byAsc = <T,>(key: keyof T) => (a: T, b: T) => -byDesc<T>(key)(a, b);

const now = () => new Date();

// ─── Local profile (stands in for a user account) ────────────────────────────

export type LocalProfile = { name: string };

export function getLocalProfile(): LocalProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as LocalProfile) : null;
  } catch {
    return null;
  }
}

export function setLocalProfile(profile: LocalProfile | null) {
  if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  else localStorage.removeItem(PROFILE_KEY);
}

export const LOCAL_USER_ID = 1;

export function localUser(): Omit<User, "passwordHash"> | null {
  const profile = getLocalProfile();
  if (!profile) return null;
  const created = new Date(0);
  return {
    id: LOCAL_USER_ID,
    name: profile.name,
    email: "",
    loginMethod: "local",
    role: "user",
    createdAt: created,
    updatedAt: created,
    lastSignedIn: created,
  };
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function getUserById(id: number) {
  const u = localUser();
  return u && u.id === id ? { ...u, passwordHash: "" } : undefined;
}

// ─── Courses ─────────────────────────────────────────────────────────────────

export async function getCoursesByUser(userId: number) {
  return mine("courses", userId).sort(byDesc<Course>("updatedAt"));
}

export async function getCourseById(id: number, userId: number) {
  return mine("courses", userId).find(c => c.id === id);
}

export async function createCourse(data: InsertCourse) {
  return insert("courses", {
    description: null,
    category: null,
    progress: 0,
    status: "active",
    color: "#c4b5fd",
    emoji: "🌸",
    courseLink: null,
    totalHours: 0,
    completedAt: null,
    createdAt: now(),
    updatedAt: now(),
    ...data,
  } as Omit<Course, "id">);
}

export async function updateCourse(id: number, userId: number, data: Partial<InsertCourse>) {
  update("courses", id, userId, data);
}

export async function deleteCourse(id: number, userId: number) {
  remove("courses", id, userId);
}

// ─── Tasks ────────────────────────────────────────────────────────────────────

export async function getTasksByUser(userId: number) {
  return mine("tasks", userId).sort(byDesc<Task>("createdAt"));
}

export async function createTask(data: InsertTask) {
  return insert("tasks", {
    courseId: null,
    description: null,
    label: "course",
    priority: "medium",
    status: "pending",
    dueDate: null,
    completedAt: null,
    createdAt: now(),
    updatedAt: now(),
    ...data,
  } as Omit<Task, "id">);
}

export async function updateTask(id: number, userId: number, data: Partial<InsertTask>) {
  update("tasks", id, userId, data);
}

export async function deleteTask(id: number, userId: number) {
  remove("tasks", id, userId);
}

// ─── Notes ────────────────────────────────────────────────────────────────────

export async function getNotesByUser(userId: number) {
  return mine("notes", userId).sort(byDesc<Note>("updatedAt"));
}

export async function createNote(data: InsertNote) {
  return insert("notes", {
    courseId: null,
    content: null,
    isSnippet: false,
    language: null,
    tags: null,
    createdAt: now(),
    updatedAt: now(),
    ...data,
  } as Omit<Note, "id">);
}

export async function updateNote(id: number, userId: number, data: Partial<InsertNote>) {
  update("notes", id, userId, data);
}

export async function deleteNote(id: number, userId: number) {
  remove("notes", id, userId);
}

// ─── Study Sessions ───────────────────────────────────────────────────────────

export async function getStudySessionsByUser(userId: number) {
  return mine("studySessions", userId).sort(byDesc<StudySession>("createdAt"));
}

export async function createStudySession(data: InsertStudySession) {
  // The router passes "YYYY-MM-DD"; keep it as a local-midnight Date like MySQL's DATE.
  const raw = data.sessionDate as unknown as string | Date;
  const sessionDate = typeof raw === "string" ? new Date(`${raw}T00:00:00`) : raw;
  return insert("studySessions", {
    courseId: null,
    notes: null,
    createdAt: now(),
    ...data,
    sessionDate,
  } as Omit<StudySession, "id">);
}

export async function getStudyStats(userId: number) {
  const sessions = await getStudySessionsByUser(userId);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  const days = Array.from(
    new Set(
      sessions.map(s => {
        const d = new Date(s.sessionDate);
        d.setHours(0, 0, 0, 0);
        return d.getTime();
      })
    )
  ).sort((a, b) => b - a);

  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (const day of days) {
    const diff = Math.round((cursor.getTime() - day) / 86_400_000);
    if (diff > 1) break;
    streak++;
    cursor = new Date(day);
  }

  return { totalMinutes, totalSessions: sessions.length, streak };
}

// ─── Calendar ─────────────────────────────────────────────────────────────────

export async function getCalendarEventsByUser(userId: number, startDate?: Date, endDate?: Date) {
  return mine("calendarEvents", userId)
    .filter(e => (!startDate || e.startTime >= startDate) && (!endDate || e.startTime <= endDate))
    .sort(byAsc<CalendarEvent>("startTime"));
}

export async function createCalendarEvent(data: InsertCalendarEvent) {
  return insert("calendarEvents", {
    courseId: null,
    taskId: null,
    description: null,
    eventType: "study",
    endTime: null,
    allDay: false,
    color: "#c4b5fd",
    createdAt: now(),
    updatedAt: now(),
    ...data,
  } as Omit<CalendarEvent, "id">);
}

export async function updateCalendarEvent(id: number, userId: number, data: Partial<InsertCalendarEvent>) {
  update("calendarEvents", id, userId, data);
}

export async function deleteCalendarEvent(id: number, userId: number) {
  remove("calendarEvents", id, userId);
}

// ─── Garden + achievements ───────────────────────────────────────────────────

export async function getGardenFlowersByUser(userId: number) {
  return mine("gardenFlowers", userId).sort(byAsc<GardenFlower>("bloomedAt"));
}

export async function createGardenFlower(data: InsertGardenFlower) {
  return insert("gardenFlowers", {
    flowerType: 1,
    positionX: 0,
    positionY: 0,
    bloomedAt: now(),
    createdAt: now(),
    ...data,
  } as Omit<GardenFlower, "id">);
}

export async function getAchievementsByUser(userId: number) {
  return mine("achievements", userId).sort(byDesc<Achievement>("earnedAt"));
}

export async function createAchievement(data: InsertAchievement) {
  return insert("achievements", {
    description: null,
    icon: "🏆",
    earnedAt: now(),
    ...data,
  } as Omit<Achievement, "id">);
}

export async function getDashboardStats(userId: number) {
  const courses = mine("courses", userId);
  const tasks = mine("tasks", userId);
  const study = await getStudyStats(userId);
  return {
    activeCourses: courses.filter(c => c.status === "active").length,
    completedCourses: courses.filter(c => c.status === "completed").length,
    pendingTasks: tasks.filter(t => t.status !== "completed").length,
    totalHours: Math.round((study.totalMinutes / 60) * 10) / 10,
    streak: study.streak,
  };
}

// ─── Public gardens ──────────────────────────────────────────────────────────
// In the static build the share link carries the flowers itself (see
// lib/sharedGarden.ts), so these only keep the router happy.

export async function createPublicGarden(userId: number, shareToken: string) {
  return insert("publicGardens", { userId, shareToken, isPublic: true, createdAt: now(), updatedAt: now() });
}

export async function getPublicGardenByToken(shareToken: string) {
  return load().tables.publicGardens.find(g => g.shareToken === shareToken) ?? null;
}

export async function getPublicGardenByUserId(userId: number) {
  return load().tables.publicGardens.find(g => g.userId === userId) ?? null;
}
