package org.qtproject.example.CambusaCritica;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Stampa la pagina mostrata (la pagina "Stampa" dell'app, con il suo foglio di stile per la stampa) con la
 * finestra di stampa di Android, che permette anche di salvarla in PDF. Nella WebView window.print() non funziona.
 */
@CapacitorPlugin(name = "Stampa")
public class StampaPlugin extends Plugin {

    @PluginMethod
    public void print(PluginCall call) {
        String title = call.getString("title", "Cambusa Critica");
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager manager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                WebView webView = getBridge().getWebView();
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(title);
                PrintAttributes attributes = new PrintAttributes.Builder()
                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                    .build();
                manager.print(title, adapter, attributes);
                call.resolve();
            } catch (Exception e) {
                call.reject("Stampa non disponibile", e);
            }
        });
    }
}
