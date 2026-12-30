# Samsung SM-A127F navigation retest

Release decision **Hold**. The device was returned to the signed QA APK
with SHA-256 `07E17D192AF98C235C02F13AD51B82FD595CA5D21E6B13CDC639B3AD88AAD3B9`.
The experimental changes were discarded.

## Android measurements

Each run tapped Home, Mantra, Jaap, Siddhi and Settings in sequence three times,
then Home, with a 600 ms pause after each tap. The first Home tap may be a no-op.
The first pass included Perfetto tracing. The second pass reused visited tabs.
Compare only equivalent passes. Counts are Android gfxinfo janky frames, not
percentages of missed taps or display refreshes.

| Experiment | First pass late | Repeat late | Repeat median | Repeat p90 |
| --- | --- | --- | --- | --- |
| Skip idle dialog state writes and redundant scroll resets | 19/19 | 15/15 | 36 ms | 69 ms |
| Also handle touch release before the compatibility click | 20/20 | 15/15 | 34 ms | 69 ms |

One observed input dispatch preceded the next Android frame by 101.5 ms.
WebViewFunctor::drawGl then occupied 63.5 ms. The trace does not establish
which renderer work blocked presentation. Next diagnostic step is a QA-only
WebView renderer trace correlated with React commits, style, raster and GPU
work on the same taps. Keep production WebView debugging disabled.

## Other checks

Observed the Panchang sign selector, Android Back, returning to Home through
the footer, and returning from Mantra after scrolling Home. Heard both selected
bell and conch previews on the restored APK. UI and audio coverage is partial.
The phone session was interrupted by a call.

The verification endpoint returned HTTP 502 PLAY_PUBLISHER_ACCESS_DENIED on
the invalid receipt fixture. No licensed test purchase was verified. Keep
checkout disabled until publisher access and a valid license test are confirmed.

## Follow-up after the call

Android WebView TracingController recorded 76,112 events on a temporary QA
build. In the selected interval after 12.5 seconds, 84 raster flushes took
425.8 ms in aggregate and 15 blocking sequence runs took 616 ms. Across the
whole trace, 51 style/layout updates directly nested in V8 calls took about
425 ms. The intervals overlap and must not be summed. These counts do not
identify a specific JS function. Remote debugging stayed off.

Moving inactive tabs offscreen yielded 23/25 late frames on first pass,
then 18/20 and 16/19 on warm repeats (p90 57 and 65 ms). The extra frames
reduced the percentage without reducing the absolute number of late frames
compared with 15/15. Removed the experiment and trace code, restored and
hash-checked the original APK. Raw trace and audio samples were removed.

The five navigation destinations displayed, and the Jaap count remained 33.
Heard both lines of the Karadarshan recitation in the diagnostic build.
On the restored build, verified the Mahakosh daily, worship and siddhi
categories, close button and Home return. Pronunciation accuracy and full
control coverage are not certified. The receipt fixture still returned 502.

## Per-tab loading and cleanup candidate

QA APK SHA-256 `95557886EC178946BDF55E2339059F906D5905FF0E110373BC999345C6441E5C`.
Signature and package checks passed. Payment verification is excluded from this
round. Do not attribute the older phone results above to this APK.

Each cached tab now handles its own lazy loading. Setup and Siddhi subscribe
to visibility through small cleanup components. Jaap keeps its original
visibility updates for counting, wake locks and timers. History totals are
read when Siddhi is active or the certificate opens.

React 18.3.1 harness on PC

- 100 hide/show cycles with unchanged test data yielded 100 cleanup calls
  and one render of a synthetic memoized child. Changed data and updated
  event handlers reached the child. Suspending a sibling left it mounted.
- Actual Setup and Siddhi components with mocked services rendered 28 and
  3 buttons respectively. Exercised the voice preview and history opener,
  verified hide/show stopped mocked speech and dismissed history. These
  counts describe rendered controls, not the number of buttons tested.
- Type checking, QA build, 61 automated tests, 130 static UI checks and test
  ad configuration passed. No Samsung device appeared in Windows or ADB.

Before acceptance, install this hash in place, repeat the same first and
warm navigation measurements, check retained counters, modal dismissal,
background audio, back navigation and recovery after interruptions.

## Connected Samsung follow-up, payment excluded

Both signed builds were installed in place on the SM-A127F. Installed
hashes matched the local APKs. No uninstall or app data clear was used.

| Build | Run | Late frames | Median | P90 |
| --- | --- | --- | --- | --- |
| 95557886 | First navigation pass | 19/19 | 42 ms | 300 ms |
| 95557886 | Repeat | 15/15 | 29 ms | 57 ms |
| 3B2AE70E | After modal checks | 16/16 | 34 ms | 81 ms |
| 3B2AE70E | Repeat | 15/15 | 31 ms | 69 ms |

The runs after modal checks are not cold-start measurements. Release
remains blocked by tab jank. Do not interpret these figures as missed taps.

On the first build, Android Back left the reset confirmation open behind
Home. Returning to Jaap exposed it again. The follow-up build routes Back
to the active tab dialog before leaving the page and dismisses stale
confirmations when Jaap pauses. Back closed the reset prompt on Jaap and it
stayed closed after navigating away and returning. The owner confirmed
resetting the session manually. Siddhi retained 33 lifetime chants.

The installed follow-up SHA-256 is
`3B2AE70E52AC50717CC50F322F4564CF9B06BC2B1430FD219F57087888F15FA2`.
Verified Setup and Jaap mudra dialogs, widget guide, and selected Ganesh
mantra audio. An isolated React fixture exercised 39 of 40 rendered setup
button handlers (restore excluded) and 3 of 3 Siddhi handlers using sample
data and stub callbacks. This is not complete physical device coverage.
Automatic review blocked the history tap and an ambiguous multi-tap sequence.
Do not count them as on-device passes. 61 tests and 130 static checks passed.
