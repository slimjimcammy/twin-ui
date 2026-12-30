import posthog from "posthog-js";

type AnalyticsEvent =
  | "signed_in"
  | "recording_started"
  | "recording_finished"
  | "post_published"
  | "transition_played"
  | "transition_liked"
  | "transition_shared";

// Only the live site sets this key, in netlify.toml, so local use sends nothing.
const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_KEY;

/** Starts PostHog. It sends page views, errors and the events above. */
export function startAnalytics() {
  if (!POSTHOG_KEY) return;
  posthog.init(POSTHOG_KEY, {
    api_host: "https://us.i.posthog.com",
    ui_host: "https://us.posthog.com",
    // Keep nothing in the visitor's browser: no cookies or local storage.
    persistence: "memory",
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    capture_exceptions: true,
    // Everything below would collect more than we need.
    autocapture: false,
    capture_pageleave: false,
    capture_dead_clicks: false,
    capture_heatmaps: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
  });
}

export function track(event: AnalyticsEvent) {
  if (POSTHOG_KEY) posthog.capture(event);
}

/** Links events to a Twin user number. Never pass a name or email. */
export function identifyUser(userId: number) {
  if (POSTHOG_KEY) posthog.identify(String(userId));
}

export function forgetUser() {
  if (POSTHOG_KEY) posthog.reset();
}
