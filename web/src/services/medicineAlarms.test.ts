import { describe, expect, it } from 'vitest';
import {
  describeNextAlarmWindow,
  formatTime12h,
  getLocalDateKey,
  isAlarmDueNow,
  type MedicineAlarmRecord,
} from '@/services/medicineAlarms';

function makeAlarm(overrides: Partial<MedicineAlarmRecord> = {}): MedicineAlarmRecord {
  return {
    id: 'alarm-1',
    patientId: 'u1',
    medicineName: 'Metformin',
    notes: 'After breakfast',
    timeOfDay: '08:30',
    enabled: true,
    soundEnabled: true,
    voiceSpeakEnabled: true,
    createdAt: '2026-12-12T00:00:00Z',
    updatedAt: '2026-12-12T00:00:00Z',
    ...overrides,
  };
}

describe('Medicine Alarm daily scheduler', () => {
  it('formats 24h time to crisp 12h AM/PM labels', () => {
    expect(formatTime12h('08:30')).toBe('8:30 AM');
    expect(formatTime12h('00:05')).toBe('12:05 AM');
    expect(formatTime12h('13:45')).toBe('1:45 PM');
  });

  it('triggers at the scheduled daily time once per day and repeats automatically the next day', () => {
    const day1At830 = new Date(2026, 11, 12, 8, 30, 0);
    const day1Key = getLocalDateKey(day1At830);
    const alarm = makeAlarm({ timeOfDay: '08:30' });

    expect(isAlarmDueNow(alarm, day1At830)).toBe(true);
    // Once triggered on Day 1, it must not re-fire on Day 1
    expect(isAlarmDueNow({ ...alarm, lastTriggeredDate: day1Key }, day1At830)).toBe(false);

    // The very next day at 08:30 it MUST trigger again automatically!
    const day2At830 = new Date(2026, 11, 13, 8, 30, 0);
    expect(isAlarmDueNow({ ...alarm, lastTriggeredDate: day1Key }, day2At830)).toBe(true);
  });

  it('respects takenDates, paused state, and snooze expiration', () => {
    const now = new Date(2026, 11, 12, 8, 30, 0);
    const todayKey = getLocalDateKey(now);

    expect(isAlarmDueNow(makeAlarm({ enabled: false }), now)).toBe(false);
    expect(isAlarmDueNow(makeAlarm({ takenDates: [todayKey] }), now)).toBe(false);

    const futureSnooze = new Date(now.getTime() + 10 * 60_000).toISOString();
    expect(
      isAlarmDueNow(makeAlarm({ lastTriggeredDate: todayKey, snoozedUntil: futureSnooze }), now),
    ).toBe(false);

    const pastSnooze = new Date(now.getTime() - 1000).toISOString();
    expect(
      isAlarmDueNow(makeAlarm({ lastTriggeredDate: todayKey, snoozedUntil: pastSnooze }), now),
    ).toBe(true);

    expect(describeNextAlarmWindow(makeAlarm({ takenDates: [todayKey] }), now)).toContain(
      'Taken today',
    );
  });
});
