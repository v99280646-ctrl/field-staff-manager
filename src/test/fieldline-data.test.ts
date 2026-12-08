import { describe, expect, it } from "vitest";

import { sortJobsByProximity, type Coordinates } from "@/lib/fieldline-data";

describe("Field job proximity", () => {
  const jobs = [
    { orderCode: "FAR", coordinates: { latitude: 19.076, longitude: 72.8777 } },
    { orderCode: "NEAR", coordinates: { latitude: 13.0827, longitude: 80.2707 } },
    { orderCode: "NO-COORDINATES", coordinates: null },
  ];

  it("sorts live jobs by distance and puts missing coordinates last", () => {
    const employeeLocation: Coordinates = { latitude: 13.0827, longitude: 80.2707 };
    const orderedJobs = sortJobsByProximity(jobs, employeeLocation);

    expect(orderedJobs.map((job) => job.orderCode)).toEqual(["NEAR", "FAR", "NO-COORDINATES"]);
    expect(jobs[0]?.orderCode).toBe("FAR");
  });

  it("preserves server ordering when device location is unavailable", () => {
    const orderedJobs = sortJobsByProximity(jobs, null);

    expect(orderedJobs.map((job) => job.orderCode)).toEqual(["FAR", "NEAR", "NO-COORDINATES"]);
    expect(orderedJobs).not.toBe(jobs);
  });
});
