import { useCallback, useEffect, useRef, useState } from 'react';
import { AlarmClock, BellRing, CheckCircle2, Clock, Volume2, X } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { getLanguageMeta } from '@/i18n/languages';
import { selectSmoothFemaleVoice } from '@/hooks/useSpeechSynthesis';
import {
  formatTime12h,
  getLocalDateKey,
  isAlarmDueNow,
  markMedicineAlarmTakenToday,
  markMedicineAlarmTriggeredToday,
  snoozeMedicineAlarm,
  subscribeMedicineAlarms,
  type MedicineAlarmRecord,
} from '@/services/medicineAlarms';
import { startRepeatingMedicineChime, stopMedicineChime } from '@/utils/alarmAudio';

function sendBrowserNotification(alarm: MedicineAlarmRecord): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const title = `Medicine Alarm: ${alarm.medicineName}`;
  const body = `${formatTime12h(alarm.timeOfDay)}${alarm.notes ? ` — ${alarm.notes}` : ''} • Please follow your doctor's prescription.`;

  if ('serviceWorker' in navigator) {
    void navigator.serviceWorker.ready
      .then((reg) =>
        reg.showNotification(title, {
          body,
          icon: '/icon.svg',
          badge: '/icon.svg',
          tag: `hm-med-${alarm.id}`,
          requireInteraction: true,
        }),
      )
      .catch(() => {
        try {
          new Notification(title, { body, icon: '/icon.svg', tag: `hm-med-${alarm.id}` });
        } catch {
          // ignore
        }
      });
    return;
  }

  try {
    new Notification(title, { body, icon: '/icon.svg', tag: `hm-med-${alarm.id}` });
  } catch {
    // ignore
  }
}

export function MedicineAlarmMonitor() {
  const { firebaseUser, profile } = useAuthStore();
  const [alarms, setAlarms] = useState<MedicineAlarmRecord[]>([]);
  const [ringingAlarm, setRingingAlarm] = useState<MedicineAlarmRecord | null>(null);
  const firedLocallyRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!firebaseUser) {
      setAlarms([]);
      setRingingAlarm(null);
      stopMedicineChime();
      return;
    }
    return subscribeMedicineAlarms(firebaseUser.uid, setAlarms);
  }, [firebaseUser]);

  const triggerAlarmAlert = useCallback(
    (alarm: MedicineAlarmRecord) => {
      setRingingAlarm(alarm);

      if (alarm.soundEnabled) {
        startRepeatingMedicineChime();
      }
      sendBrowserNotification(alarm);

      if (alarm.voiceSpeakEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const langCode = getLanguageMeta(profile?.preferredLanguage || 'en').speechCode;
          const utter = new SpeechSynthesisUtterance(
            `Medicine alarm reminder: please take ${alarm.medicineName}${
              alarm.notes ? `, ${alarm.notes}` : ''
            }.`,
          );
          utter.lang = langCode;
          utter.pitch = 1.12;
          utter.rate = 0.96;
          const chosen = selectSmoothFemaleVoice(window.speechSynthesis.getVoices(), langCode);
          if (chosen) utter.voice = chosen;
          window.speechSynthesis.speak(utter);
        } catch {
          // ignore voice error
        }
      }
    },
    [profile?.preferredLanguage],
  );

  const checkDueAlarms = useCallback(() => {
    if (!firebaseUser || alarms.length === 0) return;

    const now = new Date();
    const todayKey = getLocalDateKey(now);

    for (const alarm of alarms) {
      const localFireKey = `${alarm.id}_${todayKey}_${alarm.snoozedUntil || 'daily'}`;
      if (firedLocallyRef.current.has(localFireKey)) continue;

      if (isAlarmDueNow(alarm, now)) {
        firedLocallyRef.current.add(localFireKey);
        void markMedicineAlarmTriggeredToday(firebaseUser.uid, alarm.id, todayKey).catch(() => undefined);
        triggerAlarmAlert(alarm);
        break;
      }
    }
  }, [alarms, firebaseUser, triggerAlarmAlert]);

  useEffect(() => {
    if (!firebaseUser || alarms.length === 0) return;
    checkDueAlarms();
    const id = window.setInterval(checkDueAlarms, 5000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkDueAlarms();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [alarms, checkDueAlarms, firebaseUser]);

  useEffect(() => {
    return () => {
      stopMedicineChime();
    };
  }, []);

  if (!ringingAlarm || !firebaseUser) return null;

  const handleMarkTaken = async () => {
    stopMedicineChime();
    const active = ringingAlarm;
    setRingingAlarm(null);
    await markMedicineAlarmTakenToday(firebaseUser.uid, active.id).catch(() => undefined);
  };

  const handleSnooze = async () => {
    stopMedicineChime();
    const active = ringingAlarm;
    setRingingAlarm(null);
    await snoozeMedicineAlarm(firebaseUser.uid, active.id, 10).catch(() => undefined);
  };

  const handleDismiss = () => {
    stopMedicineChime();
    setRingingAlarm(null);
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Daily Medicine Alarm Alert"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md rounded-card-lg bg-white border-2 border-primary/30 p-6 shadow-2xl space-y-5 animate-fade-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg animate-pulse">
              <BellRing className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Daily Medicine Alarm
              </p>
              <h2 className="font-display text-xl font-bold text-primary-dark">
                {ringingAlarm.medicineName}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss medicine alarm"
            className="rounded-full p-1.5 text-slate-400 hover:bg-lavender-50 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl bg-lavender-50 border border-lavender-200 p-4 space-y-1.5 text-sm">
          <div className="flex items-center gap-2 font-semibold text-primary-dark">
            <AlarmClock className="h-4 w-4 text-primary" />
            <span>Scheduled Daily Time: {formatTime12h(ringingAlarm.timeOfDay)}</span>
          </div>
          {ringingAlarm.notes && <p className="text-xs text-slate-600">{ringingAlarm.notes}</p>}
          <p className="text-[11px] text-amber-800 pt-1">
            Please follow your doctor&apos;s prescription. This reminder repeats automatically every day.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => void handleMarkTaken()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-light px-4 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Mark Taken</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSnooze()}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-lavender-300 bg-white px-4 py-3 text-sm font-semibold text-primary-dark hover:border-primary"
          >
            <Clock className="h-4 w-4 text-primary" />
            <span>Snooze 10m</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <Volume2 className="h-4 w-4" />
            <span>Dismiss</span>
          </button>
        </div>
      </div>
    </div>
  );
}
