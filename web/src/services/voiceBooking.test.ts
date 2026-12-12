import { describe, expect, it } from 'vitest';
import { CATALOG_DOCTORS, generateScheduleSlots } from '@/data/hospitalCatalog';
import {
  buildAppointmentBookedReply,
  buildAskDoctorOrBestPrompt,
  buildAskTimePrompt,
  extractSpokenHourMinute,
  getBestRecommendedDoctor,
  matchSpokenSlot,
  pickDoctorFromMessage,
  wantsAppointmentBooking,
  wantsBestDoctorRecommendation,
} from '@/services/voiceBooking';

describe('Voice-First Appointment Booking Engine', () => {
  it('recognizes booking requests, doctor recommendations, and picks the best doctor', () => {
    expect(wantsAppointmentBooking('I want to book an appointment')).toBe(true);
    expect(wantsAppointmentBooking('Book a doctor visit please')).toBe(true);
    expect(wantsAppointmentBooking('నాకు అపాయింట్‌మెంట్ కావాలి')).toBe(true);

    expect(wantsBestDoctorRecommendation('Recommend the best doctor out there')).toBe(true);
    expect(wantsBestDoctorRecommendation('Yes go ahead with your recommendation')).toBe(true);

    const { best, topThree } = getBestRecommendedDoctor(
      CATALOG_DOCTORS,
      'Cardiology',
      'English',
      'Bengaluru',
    );
    expect(topThree).toHaveLength(3);
    expect(best.specialty).toBe('Cardiology');

    const pickedNamed = pickDoctorFromMessage(
      'Book Dr. Vikram Deshmukh',
      topThree.map((d) => CATALOG_DOCTORS.find((c) => c.id === d.id)!),
      CATALOG_DOCTORS,
    );
    expect(pickedNamed?.name).toBe('Dr. Vikram Deshmukh');

    const pickedBest = pickDoctorFromMessage(
      'Recommend the best doctor',
      topThree.map((d) => CATALOG_DOCTORS.find((c) => c.id === d.id)!),
      CATALOG_DOCTORS,
    );
    expect(pickedBest?.id).toBe(best.id);
  });

  it('parses natural spoken times and matches open doctor slots', () => {
    expect(extractSpokenHourMinute('tomorrow at 4:30 pm')).toEqual({ hour24: 16, minute: 30 });
    expect(extractSpokenHourMinute('ten thirty am')).toEqual({ hour24: 10, minute: 30 });
    expect(extractSpokenHourMinute('5 in the evening')).toEqual({ hour24: 17, minute: 0 });
    expect(extractSpokenHourMinute('రేపు 10 గంటలకు')).toEqual({ hour24: 10, minute: 0 });

    const doc = CATALOG_DOCTORS[0]!;
    const slots = generateScheduleSlots(doc.id, 3);

    const tomorrowMorning = matchSpokenSlot(slots, 'Tomorrow at 10:00 AM');
    expect(tomorrowMorning.hasTimeSignal).toBe(true);
    expect(tomorrowMorning.exactMatch).toBe(true);
    expect(tomorrowMorning.matchedSlot?.id).toMatch(/_1000$/);

    const earliest = matchSpokenSlot(slots, 'Book the earliest available slot');
    expect(earliest.exactMatch).toBe(true);
    expect(earliest.matchedSlot?.id).toBe(slots[0]?.id);
  });

  it('formats doctor prompt, time question, and "appointment booked" query output', () => {
    const { best, topThree } = getBestRecommendedDoctor(CATALOG_DOCTORS, 'General Medicine');
    const docPrompt = buildAskDoctorOrBestPrompt('en', 'Priya', best, topThree);
    expect(docPrompt).toContain(best.name);
    expect(docPrompt.toLowerCase()).toContain('recommend the best doctor');

    const timePrompt = buildAskTimePrompt('en', 'Priya', best, ['Tomorrow 10:00 AM', 'Tomorrow 4:30 PM']);
    expect(timePrompt).toContain(best.name);
    expect(timePrompt.toLowerCase()).toContain('what time are you willing to book');

    const bookedReply = buildAppointmentBookedReply(
      'en',
      'Priya',
      best,
      'Tomorrow 10:00 AM',
      'HM-512',
    );
    expect(bookedReply).toMatch(/^Appointment booked!/);
    expect(bookedReply).toContain('appointment booked');
    expect(bookedReply).toContain('HM-512');
  });
});
