package org.qtproject.example.CambusaCritica;

import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // plugin dell'app (prima di super.onCreate, che avvia il bridge)
        registerPlugin(StampaPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // dietro le barre di sistema, quando la pagina non ci arriva: il colore di sfondo dell'app, anche con il tema scuro
        getWindow().setBackgroundDrawable(new ColorDrawable(Color.parseColor("#EEE5D0")));
    }
}
