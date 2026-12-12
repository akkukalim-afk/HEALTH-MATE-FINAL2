import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface MedicineAlarmRecord {
  id: string;
  patientId: string;
  medicineName: string;
  notes?: string;
  timeOfDay: string; // "HH:mm" in 24-hour local format
  enabled: boolean;
  soundEnabled: boolean;
  voiceSpeakEnabled: boolean;
  lastTriggeredDate?: string; // "YYYY-MM-DD"
  takenDates?: string[]; // ["YYYY-MM-DD"]
  snoozedUntil?: string; // ISO string
  createdAt: string;
  updatedAt: string;
}

const CACHE_PREFIX = 'hm_medicine_alarms_v1_';

function readCachedAlarms(uid: string): MedicineAlarmRecord[] {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MedicineAlarmRecord[]) : [];
  } catch {
    return [];
  }
}

function writeCachedAlarms(uid: string, alarms: MedicineAlarmRecord[]): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${uid}`, JSON.stringify(alarms));
  } catch {
    // ignore storage quota errors
  }
}

export function getLocalDateKey(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function getLocalHHmm(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function toMinutesOfDay(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  return Number(hStr) * 60 + Number(mStr);
}

/**
 * Returns true if the daily alarm should ring right now:
 * - Alarm is enabled and has not already been marked taken today.
 * - Either snooze expired and hasn't re-fired yet, OR current local time is within [timeOfDay, timeOfDay + 2 min]
 *   and lastTriggeredDate !== today's YYYY-MM-DD (so once dismissed/triggered, it waits cleanly until tomorrow).
 */
export function isAlarmDueNow(alarm: MedicineAlarmRecord, now: Date = new Date()): boolean {
  if (!alarm.enabled) return false;

  const todayKey = getLocalDateKey(now);
  if (alarm.takenDates?.includes(todayKey)) return false;

  if (alarm.snoozedUntil) {
    const snoozeMs = Date.parse(alarm.snoozedUntil);
    if (!Number.isNaN(snoozeMs)) {
      return now.getTime() >= snoozeMs;
    }
  }

  if (alarm.lastTriggeredDate === todayKey) return false;

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = toMinutesOfDay(alarm.timeOfDay);
  const diff = currentMinutes - targetMinutes;
  return diff >= 0 && diff <= 2;
}

export function describeNextAlarmWindow(alarm: MedicineAlarmRecord, now: Date = new Date()): string {
  if (!alarm.enabled) return 'Paused';
  const todayKey = getLocalDateKey(now);
  if (alarm.takenDates?.includes(todayKey)) {
    return `Taken today • Next tomorrow at ${formatTime12h(alarm.timeOfDay)}`;
  }
  if (alarm.snoozedUntil) {
    const snoozeMs = Date.parse(alarm.snoozedUntil);
    if (!Number.isNaN(snoozeMs) && snoozeMs > now.getTime()) {
      const minsLeft = Math.max(1, Math.ceil((snoozeMs - now.getTime()) / 60_000));
      return `Snoozed (${minsLeft} min left)`;
    }
  }
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = toMinutesOfDay(alarm.timeOfDay);
  if (alarm.lastTriggeredDate === todayKey || currentMinutes > targetMinutes + 2) {
    return `Next alert tomorrow at ${formatTime12h(alarm.timeOfDay)}`;
  }
  return `Alerts daily at ${formatTime12h(alarm.timeOfDay)}`;
}

export function subscribeMedicineAlarms(
  uid: string,
  onData: (alarms: MedicineAlarmRecord[]) => void,
): Unsubscribe {
  const cached = readCachedAlarms(uid);
  if (cached.length > 0) {
    onData(cached);
  }

  const q = query(collection(db, 'users', uid, 'medicineAlarms'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MedicineAlarmRecord, 'id'>),
        }))
        .sort((a, b) => a.timeOfDay.localeCompare(b.timeOfDay));
      writeCachedAlarms(uid, items);
      onData(items);
    },
    () => {
      onData(readCachedAlarms(uid));
    },
  );
}

export async function createMedicineAlarm(params: {
  uid: string;
  medicineName: string;
  notes?: string;
  timeOfDay: string;
  soundEnabled?: boolean;
  voiceSpeakEnabled?: boolean;
}): Promise<string> {
  const now = new Date().toISOString();
  const docData: Omit<MedicineAlarmRecord, 'id'> = {
    patientId: params.uid,
    medicineName: params.medicineName.trim(),
    notes: params.notes?.trim() || '',
    timeOfDay: params.timeOfDay,
    enabled: true,
    soundEnabled: params.soundEnabled ?? true,
    voiceSpeakEnabled: params.voiceSpeakEnabled ?? true,
    takenDates: [],
    createdAt: now,
    updatedAt: now,
  };

  const ref = await addDoc(collection(db, 'users', params.uid, 'medicineAlarms'), docData);
  return ref.id;
}

export async function toggleMedicineAlarm(
  uid: string,
  alarmId: string,
  enabled: boolean,
): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'medicineAlarms', alarmId), {
    enabled,
    snoozedUntil: '',
    updatedAt: new Date().toISOString(),
  });
}

export async function markMedicineAlarmTriggeredToday(
  uid: string,
  alarmId: string,
  dateKey: string = getLocalDateKey(),
): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'medicineAlarms', alarmId), {
    lastTriggeredDate: dateKey,
    snoozedUntil: '',
    updatedAt: new Date().toISOString(),
  });
}

export async function markMedicineAlarmTakenToday(
  uid: string,
  alarmId: string,
  dateKey: string = getLocalDateKey(),
): Promise<void> {
  await updateDoc(doc(db, 'users', uid, 'medicineAlarms', alarmId), {
    lastTriggeredDate: dateKey,
    snoozedUntil: '',
    takenDates: arrayUnion(dateKey),
    updatedAt: new Date().toISOString(),
  });
}

export async function snoozeMedicineAlarm(
  uid: string,
  alarmId: string,
  minutes = 10,
): Promise<void> {
  const target = new Date(Date.now() + minutes * 60_000).toISOString();
  await updateDoc(doc(db, 'users', uid, 'medicineAlarms', alarmId), {
    snoozedUntil: target,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteMedicineAlarm(uid: string, alarmId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'medicineAlarms', alarmId));
}
