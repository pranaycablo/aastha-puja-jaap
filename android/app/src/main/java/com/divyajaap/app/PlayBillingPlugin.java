package com.divyajaap.app;

import android.app.Activity;
import androidx.annotation.NonNull;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Native Google Play Billing 8.0.0 Capacitor plugin for Aastha : Puja Jaap.
 * Supports:
 * - PDF SKUs (acknowledged): aastha_pdf_basic_19, aastha_pdf_detailed_54, aastha_pdf_complete_94
 * - Consumable Dakshina SKUs (consumed): aastha_dakshina_5, 11, 21, 51, 111, 551, 1111
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {

    private static final Set<String> CONSUMABLE_SKUS = new HashSet<>(Arrays.asList(
        "aastha_dakshina_5",
        "aastha_dakshina_11",
        "aastha_dakshina_21",
        "aastha_dakshina_51",
        "aastha_dakshina_111",
        "aastha_dakshina_551",
        "aastha_dakshina_1111"
    ));

    private BillingClient billingClient;
    private volatile PluginCall pendingCall;
    private volatile String pendingProductId;

    @Override
    public void load() {
        super.load();
        ensureBillingClient();
    }

    @Override
    protected void handleOnDestroy() {
        super.handleOnDestroy();
        pendingCall = null;
        pendingProductId = null;
        if (billingClient != null) {
            try {
                billingClient.endConnection();
            } catch (Exception ignored) {
                // Safe teardown
            }
            billingClient = null;
        }
    }

    private void ensureBillingClient() {
        if (billingClient == null) {
            PendingPurchasesParams pendingParams = PendingPurchasesParams.newBuilder()
                .enableOneTimeProducts()
                .build();
            billingClient = BillingClient.newBuilder(getContext())
                .setListener(this)
                .enablePendingPurchases(pendingParams)
                .build();
        }
    }

    @PluginMethod
    public void queryPurchases(PluginCall call) {
        String reqType = call.getString("type", "inapp");
        String productType = "subs".equals(reqType)
            ? BillingClient.ProductType.SUBS
            : BillingClient.ProductType.INAPP;

        ensureBillingClient();
        Runnable runQuery = () -> billingClient.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(productType).build(),
            (billingResult, purchases) -> {
                if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    JSObject err = new JSObject();
                    err.put("ok", false);
                    err.put("error", "Unable to query purchases: " + billingResult.getDebugMessage());
                    call.resolve(err);
                    return;
                }
                com.getcapacitor.JSArray arr = new com.getcapacitor.JSArray();
                if (purchases != null) {
                    for (Purchase p : purchases) {
                        if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED && !p.getProducts().isEmpty()) {
                            JSObject item = new JSObject();
                            item.put("productId", p.getProducts().get(0));
                            item.put("purchaseToken", p.getPurchaseToken());
                            item.put("purchaseState", p.getPurchaseState());
                            item.put("isAcknowledged", p.isAcknowledged());
                            arr.put(item);
                        }
                    }
                }
                JSObject ret = new JSObject();
                ret.put("ok", true);
                ret.put("purchases", arr);
                call.resolve(ret);
            }
        );

        if (billingClient.isReady()) {
            runQuery.run();
            return;
        }
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    runQuery.run();
                } else {
                    JSObject err = new JSObject();
                    err.put("ok", false);
                    err.put("error", "Play Billing setup failed: " + billingResult.getDebugMessage());
                    call.resolve(err);
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                JSObject err = new JSObject();
                err.put("ok", false);
                err.put("error", "Play Billing service disconnected");
                call.resolve(err);
            }
        });
    }

    @PluginMethod
    public void purchaseInApp(PluginCall call) {
        String productId = call.getString("productId");
        if (productId == null || productId.trim().isEmpty()) {
            JSObject err = new JSObject();
            err.put("purchased", false);
            err.put("error", "Missing productId");
            call.resolve(err);
            return;
        }

        if (pendingCall != null) {
            JSObject err = new JSObject();
            err.put("purchased", false);
            err.put("error", "Another purchase is already in progress");
            call.resolve(err);
            return;
        }

        ensureBillingClient();
        pendingCall = call;
        pendingProductId = productId.trim();

        if (billingClient.isReady()) {
            queryAndLaunch(pendingProductId);
            return;
        }

        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    String pid = pendingProductId;
                    if (pid == null || pid.isEmpty()) {
                        resolvePendingError("Purchase request was cancelled.");
                        return;
                    }
                    queryAndLaunch(pid);
                } else {
                    resolvePendingError("Play Billing setup failed: " + billingResult.getDebugMessage());
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                if (pendingCall != null) {
                    resolvePendingError("Play Billing service disconnected");
                }
            }
        });
    }

    private void queryAndLaunch(String productId) {
        QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
            .setProductId(productId)
            .setProductType(BillingClient.ProductType.INAPP)
            .build();

        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
            .setProductList(Collections.singletonList(product))
            .build();

        billingClient.queryProductDetailsAsync(params, (billingResult, queryProductDetailsResult) -> {
            if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                resolvePendingError("Unable to query product: " + billingResult.getDebugMessage());
                return;
            }
            List<ProductDetails> productDetailsList = queryProductDetailsResult != null
                ? queryProductDetailsResult.getProductDetailsList()
                : Collections.emptyList();
            if (productDetailsList == null || productDetailsList.isEmpty()) {
                resolvePendingError("Product not active in Play Console: " + productId);
                return;
            }
            ProductDetails details = productDetailsList.get(0);
            if (pendingCall == null || !productId.equals(pendingProductId)) return;
            if (!productId.equals(details.getProductId())) {
                resolvePendingError("Unexpected Google Play product.");
                return;
            }
            ProductDetails.OneTimePurchaseOfferDetails offer = details.getOneTimePurchaseOfferDetails();
            long rupees = productId.equals("aastha_pdf_basic_19") ? 19 :
                productId.equals("aastha_pdf_detailed_54") ? 54 :
                productId.equals("aastha_pdf_complete_94") ? 94 : 0;
            if (rupees == 0 || offer == null || !"INR".equals(offer.getPriceCurrencyCode())
                    || offer.getPriceAmountMicros() != rupees * 1000000L) {
                resolvePendingError("Google Play price differs from the displayed price. No payment started.");
                return;
            }
            Activity activity = getActivity();
            if (activity == null) {
                resolvePendingError("Activity unavailable for Play Billing sheet");
                return;
            }

            BillingFlowParams.ProductDetailsParams productDetailsParams =
                BillingFlowParams.ProductDetailsParams.newBuilder()
                    .setProductDetails(details)
                    .build();

            BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                .setProductDetailsParamsList(Collections.singletonList(productDetailsParams))
                .build();

            activity.runOnUiThread(() -> {
                BillingResult launchResult = billingClient.launchBillingFlow(activity, flowParams);
                if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    resolvePendingError("Unable to launch Play Billing: " + launchResult.getDebugMessage());
                }
            });
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, List<Purchase> purchases) {
        if (pendingCall == null || pendingProductId == null) return;
        int code = billingResult.getResponseCode();
        if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            resolvePendingCancelled();
            return;
        }
        if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            String targetSku = pendingProductId;
            billingClient.queryPurchasesAsync(
                QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
                (qResult, list) -> {
                    if (qResult.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null) {
                        for (Purchase p : list) {
                            if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED &&
                                p.getProducts().contains(targetSku)) {
                                finalizePurchase(p);
                                return;
                            }
                        }
                    }
                    resolvePendingError("Item is already owned on Google Play.");
                }
            );
            return;
        }
        if (code != BillingClient.BillingResponseCode.OK || purchases == null || purchases.isEmpty()) {
            resolvePendingError("Purchase failed: " + billingResult.getDebugMessage());
            return;
        }

        for (Purchase purchase : purchases) {
            if (purchase.getProducts().contains(pendingProductId)) {
                finalizePurchase(purchase);
                return;
            }
        }
        resolvePendingError("Google Play did not return the requested product.");
    }

    private void finalizePurchase(@NonNull Purchase purchase) {
        String sku = pendingProductId;
        if (pendingCall == null || sku == null || !purchase.getProducts().contains(sku)) return;
        if (purchase.getPurchaseState() == Purchase.PurchaseState.PENDING) {
            JSObject result = new JSObject();
            result.put("pending", true);
            result.put("purchased", false);
            PluginCall call = pendingCall;
            pendingCall = null;
            pendingProductId = null;
            call.resolve(result);
            return;
        }
        if (purchase.getPurchaseState() != Purchase.PurchaseState.PURCHASED) {
            resolvePendingError("Purchase was not completed.");
            return;
        }

        String token = purchase.getPurchaseToken();
        if (token == null || token.trim().isEmpty()) {
            resolvePendingError("Missing Google Play purchase token.");
            return;
        }

        if (CONSUMABLE_SKUS.contains(sku)) {
            ConsumeParams consumeParams = ConsumeParams.newBuilder()
                .setPurchaseToken(token)
                .build();
            billingClient.consumeAsync(consumeParams, (consumeResult, outToken) -> {
                if (consumeResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    resolvePendingSuccess(sku, outToken);
                } else {
                    resolvePendingError("Consume failed: " + consumeResult.getDebugMessage());
                }
            });
        } else if (!purchase.isAcknowledged()) {
            AcknowledgePurchaseParams ackParams = AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(token)
                .build();
            billingClient.acknowledgePurchase(ackParams, ackResult -> {
                if (ackResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    resolvePendingSuccess(sku, token);
                } else {
                    resolvePendingError("Acknowledge failed: " + ackResult.getDebugMessage());
                }
            });
        } else {
            resolvePendingSuccess(sku, token);
        }
    }

    private void resolvePendingSuccess(String sku, String token) {
        if (pendingCall == null || !sku.equals(pendingProductId)) return;
        JSObject ret = new JSObject();
        ret.put("purchased", true);
        ret.put("productId", sku);
        ret.put("purchaseToken", token);
        PluginCall c = pendingCall;
        pendingCall = null;
        pendingProductId = null;
        c.resolve(ret);
    }

    private void resolvePendingCancelled() {
        if (pendingCall == null) return;
        JSObject ret = new JSObject();
        ret.put("purchased", false);
        ret.put("cancelled", true);
        PluginCall c = pendingCall;
        pendingCall = null;
        pendingProductId = null;
        c.resolve(ret);
    }

    private void resolvePendingError(String message) {
        if (pendingCall == null) return;
        JSObject ret = new JSObject();
        ret.put("purchased", false);
        ret.put("error", message);
        PluginCall c = pendingCall;
        pendingCall = null;
        pendingProductId = null;
        c.resolve(ret);
    }
}
