package com.divyajaap.app;

import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Locale;

/** Only installed, non-network voices. Resolve after the last utterance actually finishes. */
@CapacitorPlugin(name="LocalReading")
public class LocalReadingPlugin extends Plugin {
    private final Handler ui = new Handler(Looper.getMainLooper());
    private TextToSpeech engine;
    private PluginCall pending;
    private int generation;
    private boolean ready;

    private void cancel() {
        generation++;
        if (engine != null && ready) engine.stop();
        if (pending != null) pending.reject("CANCELLED");
        pending = null;
    }

    @PluginMethod public void stop(PluginCall call) {
        ui.post(() -> { cancel(); call.resolve(); });
    }

    @PluginMethod public void read(PluginCall call) {
        ui.post(() -> {
            cancel();
            pending = call;
            int id = generation;
            if (ready) { speak(id); return; }
            if (engine != null) engine.shutdown();
            try {
                engine = new TextToSpeech(getContext(), status -> ui.post(() -> {
                    if (id != generation) return;
                    ready = status == TextToSpeech.SUCCESS;
                    if (ready) speak(id); else fail(id);
                }));
                ui.postDelayed(() -> {
                    if (id == generation && !ready && pending != null) { fail(id); generation++; }
                }, 10000);
            } catch (RuntimeException ex) { fail(id); }
        });
    }

    private void fail(int id) {
        if (id != generation || pending == null) return;
        pending.reject("OFFLINE_VOICE_UNAVAILABLE");
        pending = null;
    }

    private void speak(int id) {
        if (id != generation || pending == null) return;
        try {
            String language = pending.getString("lang", "hi");
            Voice selected = null;
            for (Voice voice : engine.getVoices()) {
                if (!voice.isNetworkConnectionRequired() &&
                    language.equals(voice.getLocale().getLanguage()) &&
                    !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                    selected = voice;
                    if ("IN".equals(voice.getLocale().getCountry())) break;
                }
            }
            if (selected == null || engine.setVoice(selected) != TextToSpeech.SUCCESS) {
                fail(id);
                return;
            }
            engine.setSpeechRate(pending.getDouble("rate", 1.0).floatValue());
            engine.setPitch(pending.getDouble("pitch", 1.0).floatValue());
            android.os.Bundle params = new android.os.Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, pending.getDouble("volume", 1.0).floatValue());
            engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String token) {}
                @Override public void onError(String token) {
                    if (token != null && token.startsWith(id + "/")) ui.post(() -> fail(id));
                }
                @Override public void onDone(String token) {
                    if (!(id + "/last").equals(token)) return;
                    ui.post(() -> {
                        if (id != generation || pending == null) return;
                        pending.resolve();
                        pending = null;
                    });
                }
            });
            String text = pending.getString("text", "").trim();
            if (text.isEmpty()) { fail(id); return; }
            for (int start = 0; start < text.length();) {
                int end = Math.min(start + 1800, text.length());
                if (end < text.length()) {
                    int space = text.lastIndexOf(' ', end);
                    if (space > start + 900) end = space;
                    if (Character.isHighSurrogate(text.charAt(end-1))) end--;
                }
                String token = id + "/" + (end == text.length() ? "last" : String.valueOf(start));
                if (engine.speak(text.substring(start,end), TextToSpeech.QUEUE_ADD, params, token) != TextToSpeech.SUCCESS) {
                    engine.stop();
                    fail(id);
                    return;
                }
                start = end;
            }
        } catch (RuntimeException ex) { fail(id); }
    }

    @Override protected void handleOnDestroy() {
        ui.post(() -> {
            cancel();
            if (engine != null) engine.shutdown();
            ready = false;
            engine = null;
        });
    }
}
