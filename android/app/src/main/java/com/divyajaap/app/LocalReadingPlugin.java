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
import java.util.ArrayDeque;
import java.util.Set;

/** Only installed, non-network voices. Resolve after the last utterance actually finishes. */
@CapacitorPlugin(name="LocalReading")
public class LocalReadingPlugin extends Plugin {
    private final Handler ui = new Handler(Looper.getMainLooper());
    private TextToSpeech engine;
    private PluginCall pending;
    private int generation;
    private boolean ready;
    private int attempt;
    private final ArrayDeque<String> alternatives = new ArrayDeque<>();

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
            alternatives.clear();
            // Do not change the user's system default. Prefer the installed Google
            // engine for Indic languages and retry with Samsung when available.
            android.content.Intent intent = new android.content.Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE);
            for (android.content.pm.ResolveInfo info : getContext().getPackageManager().queryIntentServices(intent, 0)) {
                if (info.serviceInfo == null) continue;
                String name = info.serviceInfo.packageName;
                if ("com.google.android.tts".equals(name)) alternatives.addFirst(name);
                else if ("com.samsung.SMT".equals(name)) alternatives.addLast(name);
            }
            if (ready && engine != null) {
                alternatives.remove(activeEngine);
                speak(id);
            } else open(id);
        });
    }

    private String activeEngine;
    private void open(int id) {
        if (id != generation || pending == null) return;
        int ticket = ++attempt;
        ready = false;
        if (engine != null) engine.shutdown();
        activeEngine = alternatives.pollFirst();
        try {
            engine = new TextToSpeech(getContext(), status -> ui.post(() -> {
                if (id != generation || ticket != attempt || pending == null) return;
                ready = status == TextToSpeech.SUCCESS;
                if (ready) speak(id); else retry(id);
            }), activeEngine);
            ui.postDelayed(() -> {
                if (id == generation && ticket == attempt && !ready && pending != null) retry(id);
            }, 7000);
        } catch (RuntimeException ex) { retry(id); }
    }

    private void retry(int id) {
        if (id != generation || pending == null) return;
        if (!alternatives.isEmpty()) open(id);
        else fail(id);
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
            Set<Voice> voices = engine.getVoices();
            if (voices == null) { retry(id); return; }
            for (Voice voice : voices) {
                if (!voice.isNetworkConnectionRequired() &&
                    language.equals(voice.getLocale().getLanguage()) &&
                    (voice.getFeatures() == null || !voice.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))) {
                    selected = voice;
                    if ("IN".equals(voice.getLocale().getCountry())) break;
                }
            }
            if (selected == null || engine.setVoice(selected) != TextToSpeech.SUCCESS) {
                retry(id);
                return;
            }
            engine.setSpeechRate(pending.getDouble("rate", 1.0).floatValue());
            engine.setPitch(pending.getDouble("pitch", 1.0).floatValue());
            android.os.Bundle params = new android.os.Bundle();
            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, pending.getDouble("volume", 1.0).floatValue());
            engine.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String token) {
                    if ((id + "/0").equals(token) || (id + "/last").equals(token))
                        android.util.Log.i("AasthaReading", "Offline utterance started");
                }
                @Override public void onError(String token) {
                    if (token != null && token.startsWith(id + "/")) ui.post(() -> {
                        if (id == generation && pending != null) { engine.stop(); fail(id); }
                    });
                }
                @Override public void onDone(String token) {
                    if (!(id + "/last").equals(token)) return;
                    ui.post(() -> {
                        if (id != generation || pending == null) return;
                        android.util.Log.i("AasthaReading", "Offline reading finished");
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
