/* Present only in the native WebView. WebMessage is restricted to appassets. */
if(window.KotobaNative?.postMessage){
 window.KotobaAndroid={
  speak:text=>window.KotobaNative.postMessage(JSON.stringify({action:'speak',text:String(text)})),
  saveJson:(name,contents)=>window.KotobaNative.postMessage(JSON.stringify({action:'save',name:String(name),contents:String(contents)})),
  saveImage:(name,dataUrl)=>window.KotobaNative.postMessage(JSON.stringify({action:'image',name:String(name),contents:String(dataUrl)}))
 };
}
