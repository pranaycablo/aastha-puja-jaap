package com.divyajaap.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.widget.RemoteViews;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public class AasthaPanchangWidgetProvider extends AppWidgetProvider {

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if ("com.divyajaap.app.WIDGET_PINNED_SUCCESS".equals(intent.getAction())) {
            AppWidgetManager appWidgetManager = AppWidgetManager.getInstance(context);
            ComponentName thisWidget = new ComponentName(context, AasthaPanchangWidgetProvider.class);
            int[] allWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget);
            for (int widgetId : allWidgetIds) {
                updateWidget(context, appWidgetManager, widgetId);
            }
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void updateWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_aastha_panchang);

        Calendar cal = Calendar.getInstance();
        int dayOfWeek = cal.get(Calendar.DAY_OF_WEEK); // 1 = Sunday, 2 = Monday, ... 7 = Saturday

        String dayNameHi;
        String choghadiyaHi;
        String rahuKaalHi;
        String mantraHi;

        switch (dayOfWeek) {
            case Calendar.SUNDAY:
                dayNameHi = "रविवार • सूर्य नारायण";
                choghadiyaHi = "अमृत / लाभ (सर्व सिद्धि)";
                rahuKaalHi = "16:30 - 18:00 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ सूर्याय नमः • ॐ श्रीं";
                break;
            case Calendar.MONDAY:
                dayNameHi = "सोमवार • देवाधिदेव शिव";
                choghadiyaHi = "अमृत (मनोकामना पूर्ति)";
                rahuKaalHi = "07:30 - 09:00 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ नमः शिवाय • महामृत्युंजय";
                break;
            case Calendar.TUESDAY:
                dayNameHi = "मंगलवार • संकटमोचन";
                choghadiyaHi = "शुभ / अमृत (संकट नाश)";
                rahuKaalHi = "15:00 - 16:30 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ हं हनुमते नमः • श्रीराम";
                break;
            case Calendar.WEDNESDAY:
                dayNameHi = "बुधवार • विघ्नहर्ता गणेश";
                choghadiyaHi = "लाभ / अमृत (व्यापार वृद्धि)";
                rahuKaalHi = "12:00 - 13:30 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ गं गणपतये नमः • बुद्धि";
                break;
            case Calendar.THURSDAY:
                dayNameHi = "गुरुवार • भगवान विष्णु";
                choghadiyaHi = "शुभ / गुरु अमृत (विद्या, ज्ञान)";
                rahuKaalHi = "13:30 - 15:00 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ नमो भगवते वासुदेवाय";
                break;
            case Calendar.FRIDAY:
                dayNameHi = "शुक्रवार • भगवती जगदम्बा";
                choghadiyaHi = "चर / लाभ (ऐश्वर्य व समृद्धि)";
                rahuKaalHi = "10:30 - 12:00 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ दुं दुर्गायै नमः • श्रीं";
                break;
            case Calendar.SATURDAY:
            default:
                dayNameHi = "शनिवार • कर्मफलदाता शनि";
                choghadiyaHi = "शुभ / अमृत (कष्ट निवारण)";
                rahuKaalHi = "09:00 - 10:30 (अशुभ)";
                mantraHi = "📿 मंत्र: ॐ शं शनैश्चराय नमः";
                break;
        }

        views.setTextViewText(R.id.widget_day_text, dayNameHi);
        views.setTextViewText(R.id.widget_choghadiya_val, choghadiyaHi);
        views.setTextViewText(R.id.widget_rahukaal_val, rahuKaalHi);
        views.setTextViewText(R.id.widget_mantra_text, mantraHi);

        // Click on widget launches MainActivity
        Intent intent = new Intent(context, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, flags);
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
