# Kotoba para Android • v259

A PWA pode ser instalada pelo Chrome (menu > Instalar aplicativo) quando o site estiver publicado em HTTPS e a preparação offline concluir.

Também foi criado um projeto Android nativo em `android/`, com WebViewAssetLoader para o conteúdo local HTTPS, WebMessage restrito à origem do app, voz japonesa nativa, seleção de arquivos e exportação via seletor do Android. O APK inclui todo o catálogo, guias e base de escrita para uso sem rede já na primeira abertura. A sincronização é opcional e usa o mesmo projeto Supabase configurado no site.

## Gerar APK via GitHub Actions (sem Android Studio)
1. Envie a atualização para uma branch do repositório e faça merge depois de verificar os testes.
2. Abra **Actions > Kotoba v259 - gerar APK Android > Run workflow** e selecione a branch atualizada.
3. Aguarde a compilação verde. Abra a execução e baixe o artefato `Kotoba-v259-Android-debug`. Extraia o ZIP para obter `app-debug.apk`.
4. Transfira para o celular. Esse APK é de teste, assinado com chave de debug, não é uma publicação da Play Store. Para distribuição definitiva, gere uma chave de assinatura release e AAB pelo Android Studio. Não publique chaves no GitHub.

## Local
Abra `android/` no Android Studio (SDK Android 35, JDK 17 e Gradle 8.10.2). Compile o módulo app. O Gradle copia os recursos do site automaticamente no build.

## Antes de migrar
Os dados do Chrome/PWA e do APK são separados pelo Android. Exporte um backup do navegador e importe no APK, ou sincronize com a mesma conta. Não desinstale o app antes de fazer backup.

A voz depende da instalação de uma voz japonesa no Android (para uso offline, baixe uma voz local). Android 7+ exige WebView atualizado. O APK não foi compilado neste ambiente, que não possui SDK/Gradle; a rotina CI foi incluída para gerar o pacote. Teste em aparelho físico antes de distribuição.
