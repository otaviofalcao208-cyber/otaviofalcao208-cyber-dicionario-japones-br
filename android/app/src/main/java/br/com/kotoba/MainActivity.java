package br.com.kotoba;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import org.json.JSONObject;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final String ORIGIN="https://appassets.androidplatform.net";
    private static final String START=ORIGIN+"/assets/index.html";
    private static final int PICK=2581,SAVE=2582;
    private WebView web; private TextToSpeech tts; private boolean ttsReady=false;
    private ValueCallback<Uri[]> upload; private byte[] pendingSave;
    private boolean own(Uri uri) {return uri!=null && "https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getHost()) && uri.getPath()!=null && uri.getPath().startsWith("/assets/");}
    @Override public void onCreate(Bundle savedInstanceState){
        super.onCreate(savedInstanceState);
        web=new WebView(this);
        android.widget.FrameLayout viewport=new android.widget.FrameLayout(this);
        viewport.setBackgroundColor(Color.rgb(17,24,39));
        viewport.addView(web);
        setContentView(viewport);
        web.setBackgroundColor(Color.rgb(246,246,240));
        if(android.os.Build.VERSION.SDK_INT>=30){
            viewport.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets i=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout()|android.view.WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);return WindowInsets.CONSUMED;
            });
        }
        viewport.requestApplyInsets();
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        WebView.setWebContentsDebuggingEnabled(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){return loader.shouldInterceptRequest(req.getUrl());}
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
                Uri uri=req.getUrl();if(own(uri))return false;
                if(req.isForMainFrame()&&"https".equals(uri.getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}catch(Exception e){toast("Não foi possível abrir o link.");}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(upload!=null)upload.onReceiveValue(null);upload=callback;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","application/octet-stream","application/gzip","text/plain"});
                try{startActivityForResult(intent,PICK);}catch(Exception e){upload.onReceiveValue(null);upload=null;toast("Não foi possível abrir arquivos.");}
                return true;
            }
            @Override public boolean onJsAlert(WebView view,String url,String message,JsResult result){
                new AlertDialog.Builder(MainActivity.this).setMessage(message).setPositiveButton("OK",(d,w)->result.confirm()).setOnCancelListener(d->result.cancel()).show();return true;
            }
            @Override public boolean onJsConfirm(WebView view,String url,String message,JsResult result){
                new AlertDialog.Builder(MainActivity.this).setMessage(message).setPositiveButton("Confirmar",(d,w)->result.confirm()).setNegativeButton("Cancelar",(d,w)->result.cancel()).setOnCancelListener(d->result.cancel()).show();return true;
            }
        });
        if(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)){
            WebViewCompat.addWebMessageListener(web,"KotobaNative",Collections.singleton(ORIGIN),(view,message,sourceOrigin,isMainFrame,reply)->{
                if(!isMainFrame||!"https".equals(sourceOrigin.getScheme())||!"appassets.androidplatform.net".equals(sourceOrigin.getHost())||(sourceOrigin.getPort()!=-1&&sourceOrigin.getPort()!=443))return;
                try{
                    String raw=message.getData();if(raw==null||raw.length()>22000000)return;
                    JSONObject json=new JSONObject(raw);String action=json.optString("action");
                    if("speak".equals(action))runOnUiThread(()->speak(json.optString("text")));
                    else if("save".equals(action)||"image".equals(action))runOnUiThread(()->save(json,action));
                }catch(Exception e){runOnUiThread(()->toast("Não foi possível processar a ação."));}
            });
        }
        tts=new TextToSpeech(this,status->{if(status==TextToSpeech.SUCCESS&&tts!=null)ttsReady=tts.setLanguage(Locale.JAPAN)>=TextToSpeech.LANG_AVAILABLE;});
        web.loadUrl(START);
    }
    private void speak(String text){
        if(!ttsReady){toast("Instale uma voz japonesa nas configurações de síntese de voz do Android.");return;}
        if(!text.isEmpty())tts.speak(text.substring(0,Math.min(text.length(),4000)),TextToSpeech.QUEUE_FLUSH,null,"kotoba-tts");
    }
    private void save(JSONObject data,String action){
        if(pendingSave!=null){toast("Finalize a exportação anterior.");return;}
        String name=data.optString("name","kotoba-backup.json").replaceAll("[^a-zA-Z0-9._-]","_");
        String contents=data.optString("contents","");
        String type="application/json";
        try{if("image".equals(action)){if(!contents.startsWith("data:image/png;base64,"))return;pendingSave=Base64.decode(contents.substring(contents.indexOf(',')+1),Base64.DEFAULT);type="image/png";}else pendingSave=contents.getBytes(StandardCharsets.UTF_8);
            if(pendingSave.length>18000000){pendingSave=null;toast("Arquivo muito grande.");return;}
            Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE,name);startActivityForResult(intent,SAVE);
        }catch(Exception e){pendingSave=null;toast("Não foi possível exportar.");}
    }
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        if(req==PICK&&upload!=null){upload.onReceiveValue(result==RESULT_OK&&data!=null&&data.getData()!=null?new Uri[]{data.getData()}:null);upload=null;}
        if(req==SAVE){byte[] bytes=pendingSave;pendingSave=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&bytes!=null){
            try(OutputStream stream=getContentResolver().openOutputStream(data.getData(),"w")){if(stream==null)throw new Exception("sem arquivo");stream.write(bytes);toast("Arquivo exportado.");}
            catch(Exception e){toast("Não foi possível gravar o arquivo.");}
        }}
    }
    private void toast(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
    @Override public void onBackPressed(){if(web!=null&&web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onDestroy(){if(tts!=null){tts.stop();tts.shutdown();}if(upload!=null){upload.onReceiveValue(null);upload=null;}if(web!=null)web.destroy();super.onDestroy();}
}
