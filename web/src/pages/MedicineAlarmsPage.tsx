import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlarmClock,
  AlertTriangle,
  Bell,
  BellRing,
  CheckCircle2,
  Pill,
  Plus,
  Trash2,
  Volume2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { MEDICINES_CATALOG } from '@/data/medicinesCatalog';
import { useAuthStore } from '@/stores/authStore';
import {
  createMedicineAlarm,
  deleteMedicineAlarm,
  describeNextAlarmWindow,
  formatTime12h,
  getLocalDateKey,
  markMedicineAlarmTakenToday,
  subscribeMedicineAlarms,
  toggleMedicineAlarm,
  type MedicineAlarmRecord,
} from '@/services/medicineAlarms';
import { playSingleMedicineChime } from '@/utils/alarmAudio';

const TIME_PRESETS = [
  { label: 'Morning (8:00 AM)', value: '08:00' },
  { label: 'Afternoon (1:00 PM)', value: '13:00' },
  { label: 'Evening (6:00 PM)', value: '18:00' },
  { label: 'Night (9:00 PM)', value: '21:00' },
];

export function MedicineAlarmsPage() {
  const navigate = useNavigate();
  const { firebaseUser } = useAuthStore();

  const [alarms, setAlarms] = useState<MedicineAlarmRecord[]>([]);
  const [medicineName, setMedicineName] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('08:30');
  const [notes, setNotes] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceSpeakEnabled, setVoiceSpeakEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () =>
      typeof window !== 'undefined' && 'Notification' in window
        ? Notification.permission
        : 'unsupported',
  );

  useEffect(() => {
    if (!firebaseUser) return;
    return subscribeMedicineAlarms(firebaseUser.uid, setAlarms);
  }, [firebaseUser]);

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    const res = await Notification.requestPermission();
    setNotifPermission(res);
    if (res === 'granted') {
      playSingleMedicineChime();
      setStatusBanner('Daily alerts enabled! WebPilot Health will alert you every day at your set time.');
    }
  };

  const handleCreateAlarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !medicineName.trim() || !timeOfDay) return;

    setSaving(true);
    setStatusBanner(null);
    try {
      await createMedicineAlarm({
        uid: firebaseUser.uid,
        medicineName: medicineName.trim(),
        notes: notes.trim(),
        timeOfDay,
        soundEnabled,
        voiceSpeakEnabled,
      });
      playSingleMedicineChime();
      setStatusBanner(
        `Daily alarm set for ${medicineName.trim()} at ${formatTime12h(timeOfDay)} — repeats every day automatically.`,
      );
      setMedicineName('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  const todayKey = getLocalDateKey();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header Cabinet Intro */}
        <section className="hm-glass-card rounded-card-lg p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary-light text-white shadow-md">
                <AlarmClock className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-primary-dark">
                  Medicine Alarm Cabinet
                </h1>
                <p className="text-sm text-slate-600">
                  Set a medicine alarm once — WebPilot Health alerts you every day automatically at your
                  chosen time.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => playSingleMedicineChime()}
                className="inline-flex items-center gap-1.5 rounded-full border border-lavender-300 bg-white px-4 py-2 text-xs font-semibold text-primary-dark hover:border-primary"
              >
                <Volume2 className="h-3.5 w-3.5 text-primary" />
                <span>Test Alarm Sound</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/medicines')}
                className="inline-flex items-center gap-1.5 rounded-full border border-lavender-300 bg-white px-4 py-2 text-xs font-semibold text-primary-dark hover:border-primary"
              >
                <Pill className="h-3.5 w-3.5 text-primary" />
                <span>Medicine Precautions</span>
              </button>
            </div>
          </div>

          {/* Browser notification status bar */}
          <div className="rounded-2xl border border-lavender-200 bg-lavender-50/85 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-primary-dark">
              <Bell className="h-4 w-4 text-primary shrink-0" />
              <span>
                {notifPermission === 'granted'
                  ? 'Browser alerts are ON — daily alarms play chime, soothing receptionist voice, and system notifications.'
                  : notifPermission === 'denied'
                    ? 'Browser notifications are blocked in site settings — in-app sound & popup alerts will still appear while open.'
                    : 'Enable browser notifications so daily medicine alarms alert you even if this tab is in the background.'}
              </span>
            </div>
            {notifPermission === 'default' && (
              <button
                type="button"
                onClick={() => void handleRequestNotifications()}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 font-semibold text-white shadow-sm hover:opacity-95"
              >
                <BellRing className="h-3.5 w-3.5" />
                <span>Enable Notifications</span>
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 flex items-start gap-2.5 text-xs text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Please follow your doctor&apos;s prescription.</strong> Enter the medicine and
              timing prescribed by your doctor; the receptionist does not prescribe dosages.
            </span>
          </div>

          {statusBanner && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{statusBanner}</span>
            </div>
          )}
        </section>

        {/* Add Daily Medicine Alarm Form */}
        <section className="hm-glass-card rounded-card-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-primary-dark">
            Add Medicine to Daily Cabinet
          </h2>

          <form onSubmit={(e) => void handleCreateAlarm(e)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="med-alarm-name"
                  className="block text-xs font-semibold text-primary-dark"
                >
                  Medicine Name *
                </label>
                <input
                  id="med-alarm-name"
                  type="text"
                  required
                  value={medicineName}
                  onChange={(e) => setMedicineName(e.target.value)}
                  placeholder="e.g. Metformin, Vitamin D3, Amlodipine"
                  className="w-full rounded-2xl border border-lavender-300 bg-white px-4 py-3 text-sm focus:border-primary focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {MEDICINES_CATALOG.slice(0, 6).map((m) => (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setMedicineName(m.name)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                        medicineName === m.name
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-slate-600 border-lavender-200 hover:border-primary'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="med-alarm-time"
                  className="block text-xs font-semibold text-primary-dark"
                >
                  Daily Alert Time *
                </label>
                <input
                  id="med-alarm-time"
                  type="time"
                  required
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  className="w-full rounded-2xl border border-lavender-300 bg-white px-4 py-3 text-sm font-semibold text-primary-dark focus:border-primary focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {TIME_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setTimeOfDay(preset.value)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                        timeOfDay === preset.value
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-slate-600 border-lavender-200 hover:border-primary'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="med-alarm-notes"
                className="block text-xs font-semibold text-primary-dark mb-1.5"
              >
                Doctor&apos;s Note / Meal Instruction (Optional)
              </label>
              <input
                id="med-alarm-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Take after breakfast with water"
                className="w-full rounded-2xl border border-lavender-300 bg-white px-4 py-3 text-sm focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={soundEnabled}
                    onChange={(e) => setSoundEnabled(e.target.checked)}
                    className="h-4 w-4 rounded border-lavender-300 text-primary"
                  />
                  <span>Play chime sound</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={voiceSpeakEnabled}
                    onChange={(e) => setVoiceSpeakEnabled(e.target.checked)}
                    className="h-4 w-4 rounded border-lavender-300 text-primary"
                  />
                  <span>Spoken voice reminder</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-primary-light px-6 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition"
              >
                <Plus className="h-4 w-4" />
                <span>{saving ? 'Saving Alarm...' : 'Save Daily Alarm'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Active Daily Alarms Cabinet List */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-primary-dark px-1">
            Your Daily Medicine Alarms ({alarms.length})
          </h2>

          {alarms.length === 0 ? (
            <div className="hm-glass-card rounded-card-lg p-8 text-center text-sm text-slate-500">
              Your medicine alarm cabinet is empty. Add your first daily medicine above — once saved,
              WebPilot Health will alert you every day at that time.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alarms.map((alarm) => {
                const takenToday = Boolean(alarm.takenDates?.includes(todayKey));
                return (
                  <div
                    key={alarm.id}
                    className={`hm-glass-card rounded-card p-5 space-y-3 transition ${
                      alarm.enabled ? 'border border-lavender-300' : 'opacity-70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-2xl font-bold text-primary-dark">
                            {formatTime12h(alarm.timeOfDay)}
                          </span>
                          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold text-primary-dark">
                            Daily
                          </span>
                        </div>
                        <h3 className="font-display text-base font-bold text-primary-dark">
                          {alarm.medicineName}
                        </h3>
                        {alarm.notes && <p className="text-xs text-slate-600">{alarm.notes}</p>}
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={alarm.enabled}
                        aria-label={`Toggle alarm for ${alarm.medicineName}`}
                        onClick={() =>
                          firebaseUser &&
                          void toggleMedicineAlarm(firebaseUser.uid, alarm.id, !alarm.enabled)
                        }
                        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                          alarm.enabled ? 'bg-primary' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                            alarm.enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <p className="text-xs text-slate-500">{describeNextAlarmWindow(alarm)}</p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-lavender-200/70">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={takenToday}
                          onClick={() =>
                            firebaseUser &&
                            void markMedicineAlarmTakenToday(firebaseUser.uid, alarm.id)
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            takenToday
                              ? 'bg-emerald-100 text-emerald-700 cursor-default'
                              : 'bg-lavender-100 text-primary-dark hover:bg-primary hover:text-white'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{takenToday ? 'Taken Today' : 'Mark Taken'}</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          firebaseUser && void deleteMedicineAlarm(firebaseUser.uid, alarm.id)
                        }
                        aria-label={`Delete alarm for ${alarm.medicineName}`}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
