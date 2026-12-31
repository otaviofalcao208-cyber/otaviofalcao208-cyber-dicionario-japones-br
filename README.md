# Kotoba v259 · Japonês e português

O início usa o tema azul com navegação superior no computador e menu inferior em telas menores que 960 px. Em Estudar, o Café japonês reúne seis objetos, exemplos, voz japonesa e um quiz de seis perguntas. Os favoritos usam os mesmos IDs do dicionário. As avaliações antigas dos flashcards continuam compatíveis com backups mesmo com a retirada da tela de flashcards.

O catálogo tem 8.814 fichas. A busca, os filtros JLPT, o teclado japonês, a pesquisa manuscrita, a edição, a prática de escrita, as contas, o backup e o cache offline ficam no projeto. O nível JLPT é uma classificação comunitária. O áudio depende da voz japonesa instalada. A palavra do dia varia por dia UTC.

## Rodar no computador
Na pasta deste README, execute `python -m http.server 8000 --bind 127.0.0.1` e abra http://localhost:8000/. No Windows com o inicializador Python, use `py -m http.server 8000 --bind 127.0.0.1`. A leitura do catálogo requer um servidor local ou hospedagem HTTPS. No Windows também há o atalho TESTAR-WINDOWS.cmd.

## Atualizar o repositório
1. Antes de substituir a versão publicada, exporte o backup JSON do Kotoba atual e guarde-o fora do navegador. Mantenha a URL original para migrar os dados do mesmo navegador.
2. Se usar o ZIP, extraia o conteúdo na raiz de uma cópia do repositório em uma branch nova, incluindo a pasta .github. Se usar o patch Git fornecido separadamente, aplique-o com os comandos abaixo a partir do checkout limpo do projeto original. Escolha um dos dois métodos.
3. Confira as mudanças, rode os testes com Node.js 22 e envie a branch. Valide os resultados dos testes de navegador antes de mesclar em main.

```sh
git switch -c kotoba-v259
git apply --check ../Kotoba-v259.patch
git apply --index ../Kotoba-v259.patch
npm test
git diff --cached --stat
git commit -m "Kotoba v259: interface azul responsiva e Cafe japones"
git push -u origin kotoba-v259
```

O patch foi preparado em relação à cópia original analisada. Se o Git indicar conflito, confira as mudanças recentes antes de aplicar. O workflow de validação salva capturas para celular e desktop. Para publicar no GitHub Pages já configurado para main, revise e mescle o pull request. Depois, feche todas as abas antigas e abra o site novamente. Em caso de falha de migração, não limpe os dados locais.

## Manutenção
- Estrutura e navegação em index.html, pratica.html e src/nav.js. Estilo em src/theme.css, src/practice.css e src/blue.css.
- Cena e quiz em src/cafe.js. Busca e edição em src/app.js. Treino em src/practice.js.
- Dados em src/model.js, src/store.js, src/backup.js e src/sync.js. Mantivemos as chaves legadas e o arquivo data/catalog-v258.json para compatibilidade.
- Ao atualizar a base, execute `node tools/build-catalog.cjs`. Depois de mudar qualquer recurso do app, execute `npm run stamp` e `npm test`.
- Consulte SUPABASE.md para configurar a sincronização manual e ANDROID.md para compilar o APK de teste. Nenhuma credencial privada deve entrar no repositório.
