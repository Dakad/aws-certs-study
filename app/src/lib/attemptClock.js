// Test-attempt clock semantics: the timer counts only time spent on the test
// page. Leaving the page (navigating away, closing/refreshing the tab,
// switching browser tabs) banks the elapsed seconds into the attempt; returning
// resumes. This replaces wall-clock counting from `startedAt`, which also
// counted time away from the page.
//
// An attempt carries two clock fields:
//   accumulatedSec — total seconds banked while the page was open (excludes
//                    the currently running segment)
//   runningSince   — timestamp the current running segment began, or null when
//                    the clock is stopped
// Legacy attempts (saved before these fields existed) are migrated on load:
// their wall-clock elapsed so far becomes the banked starting point.

export function migrateAttempt(a) {
  if (!a || a.accumulatedSec !== undefined) return a;
  const banked = a.startedAt ? Math.max(0, (Date.now() - a.startedAt) / 1000) : 0;
  return { ...a, accumulatedSec: banked, runningSince: null };
}

// Elapsed seconds to display: frozen at submit (timeUsedSec), otherwise the
// banked total plus the live segment.
export function elapsedOf(a) {
  if (!a) return 0;
  if (a.timeUsedSec !== null && a.timeUsedSec !== undefined) return a.timeUsedSec;
  const live = a.runningSince != null ? Math.max(0, (Date.now() - a.runningSince) / 1000) : 0;
  return (a.accumulatedSec ?? 0) + live;
}

// Stop the clock, banking the running segment. Returns the attempt unchanged
// when nothing is running.
export function bankClock(a) {
  if (!a || a.runningSince == null) return a;
  return {
    ...a,
    accumulatedSec: (a.accumulatedSec ?? 0) + (Date.now() - a.runningSince) / 1000,
    runningSince: null,
  };
}

// Start the clock if the attempt has begun and is unsubmitted. Returns the
// attempt unchanged when the clock should not run.
export function resumeClock(a) {
  if (!a || !a.startedAt || a.submittedAt || a.runningSince != null) return a;
  return { ...a, runningSince: Date.now() };
}
