import { describe, expect, it } from 'vitest';
import { detectWholeAppCommand } from '@/services/appController';

describe('Whole-App LLM Command Controller', () => {
  it('detects navigation commands across all major screens', () => {
    const alarmNav = detectWholeAppCommand('Open Medicine Alarms', 'Priya');
    expect(alarmNav?.action).toEqual({ type: 'navigate', route: '/medicine-alarms' });

    const journeyNav = detectWholeAppCommand('Show my journey', 'Priya');
    expect(journeyNav?.action).toEqual({ type: 'navigate', route: '/journey' });

    const apptsNav = detectWholeAppCommand('Go to appointments', 'Priya');
    expect(apptsNav?.action).toEqual({ type: 'navigate', route: '/appointments' });

    const settingsNav = detectWholeAppCommand('Take me to settings', 'Priya');
    expect(settingsNav?.action).toEqual({ type: 'navigate', route: '/settings' });
  });

  it('parses spoken daily medicine alarm commands cleanly', () => {
    const alarmCmd = detectWholeAppCommand(
      'Set a medicine alarm for Metformin at 8:30 AM after breakfast',
      'Priya',
    );
    expect(alarmCmd?.action.type).toBe('create_medicine_alarm');
    expect(alarmCmd?.action.medicineName).toBe('Metformin');
    expect(alarmCmd?.action.timeOfDay).toBe('08:30');
    expect(alarmCmd?.action.notes).toBe('after breakfast');

    const remindCmd = detectWholeAppCommand('Remind me to take Paracetamol at 9 PM', 'Priya');
    expect(remindCmd?.action.type).toBe('create_medicine_alarm');
    expect(remindCmd?.action.medicineName).toBe('Paracetamol');
    expect(remindCmd?.action.timeOfDay).toBe('21:00');
  });

  it('detects journey check-in, hands-free toggle, and global search commands', () => {
    const checkIn = detectWholeAppCommand("I've arrived at the hospital", 'Priya');
    expect(checkIn?.action.type).toBe('check_in_journey');

    const toggleHandsFree = detectWholeAppCommand('Turn off hands-free', 'Priya');
    expect(toggleHandsFree?.action).toEqual({ type: 'toggle_hands_free', enabled: false });

    const searchCmd = detectWholeAppCommand('Search Apollo Hospital', 'Priya');
    expect(searchCmd?.action).toEqual({
      type: 'search_app',
      query: 'Apollo Hospital',
      route: '/doctors',
    });
  });
});
