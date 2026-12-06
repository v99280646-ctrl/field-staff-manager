import { describe, expect, it } from "vitest";

import { ATTENDANCE_RECORDS, FIELD_JOBS, sortJobsByProximity } from "@/lib/fieldline-data";

describe("Fieldline demo data", () => {
  it("puts the nearest sample job first for the employee location", () => {
    const orderedJobs = sortJobsByProximity(FIELD_JOBS, { latitude: 13.0827, longitude: 80.2707 });

    expect(orderedJobs[0]?.id).toBe("sunrise-mart");
  });

  it("includes date, check-in, checkout, and duration on attendance records", () => {
    for (const record of ATTENDANCE_RECORDS) {
      expect(record).toEqual(expect.objectContaining({
        date: expect.any(String),
        checkIn: expect.any(String),
        checkOut: expect.any(String),
        duration: expect.any(String),
      }));
    }
  });
});