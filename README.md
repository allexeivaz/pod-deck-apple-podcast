# PodDeck

App não oficial para ouvir Apple Podcasts na Google TV, Android TV e Fire TV com o controle remoto. Projeto independente, sem vínculo com a Apple. Apple e Apple Podcasts são marcas da Apple Inc.

Ele abre o player web oficial (podcasts.apple.com) e acrescenta a navegação por setas, a tela "Tocando agora", as teclas de mídia e o áudio em segundo plano. O login é o da Apple; o app não lê nem guarda a senha. A base veio do SoundDeck (Apple Music), em [sound-deck-apple-music](https://github.com/allexeivaz/sound-deck-apple-music).

## Controle remoto

| Tecla | Ação |
|---|---|
| Setas | Navegar |
| OK em um episódio | Tocar ou pausar |
| OK em um programa | Abrir a página dele |
| OK longo | Opções: ir para o podcast, reproduzir a seguir, salvar... |
| Esquerda no conteúdo | Menu lateral |
| Esquerda no menu lateral | "Tocando agora" |
| Direita em um episódio de lista | Barra de reprodução |
| Informação (Google TV) | De qualquer tela, vai à barra de reprodução; de novo, volta ao ponto em que estava |
| Voltar longo ou Menu | Barra de reprodução; se já está nela, liga o cursor |
| Avançar / retroceder | +30 s / -15 s, também fora do app |
| Próxima | Próximo episódio da fila; sem fila, +30 s |

**Tocando agora:** velocidade (0,8× a 2×), voltar 15 s, tocar, avançar 30 s e próximo da fila. Cima vai à barra de tempo; mais uma vez, ao botão **Descrição**, no canto superior direito. O texto fica fechado até esse botão ser usado.

**Descrição aberta:** a capa vai para a esquerda e o texto aparece grande, à direita. Cima e baixo passam de trecho em trecho; esquerda volta aos controles; Voltar fecha o texto e devolve a capa ao centro. O texto não acompanha o áudio, porque a descrição não tem marcação de tempo.

## Arquivos

| Arquivo | Papel |
|---|---|
| `app/src/main/assets/tv.js` | Foco, menus, barra, "Tocando agora". Se a Apple mudar o site, o ajuste é aqui |
| `app/src/main/java/br/com/poddeck/player/MainActivity.kt` | WebView, teclas, cursor e login |
| `app/src/main/java/br/com/poddeck/player/PlaybackService.kt` | Áudio fora do app e teclas de mídia |
| `app/src/debug/` | Nome, ícone e banner da Apple, só para as TVs do dono. Fica fora do Git |

## Compilar e instalar

Requer JDK 17 e Android SDK 35. `-PbuildRoot` e `--project-cache-dir` evitam erros por esta pasta ser sincronizada.

```bash
JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home ./gradlew assembleDebug lintDebug --project-cache-dir /tmp/poddeck-cache -PbuildRoot=/tmp/poddeck
```

O APK sai em `/tmp/poddeck/app/outputs/apk/debug/app-debug.apk`. Para a Fire TV, acrescente `-PfireTv`. Copie cada APK antes de gerar o outro: a segunda compilação apaga o primeiro.

```bash
/opt/homebrew/share/android-commandlinetools/platform-tools/adb -s IP_DA_TV:5555 install -r /tmp/poddeck/app/outputs/apk/debug/app-debug.apk
```

Reinstalar mantém o login; desinstalar apaga. A cada versão, aumente `versionCode` e `versionName` em `app/build.gradle.kts`.

## Regras

1. Não baixar nem gravar episódios. A reprodução é sempre a do player da Apple.
2. Não guardar nem registrar senha, código ou token.
3. Só páginas `https` de `apple.com` abrem no app. Câmera e microfone são sempre negados.
4. Não publicar `app/src/debug/` nem os APKs das TVs: levam marcas da Apple.
5. Ao terminar de montar a página, o site apaga atributos que não conhece. Por isso `state()` refaz o destaque.

## Testes (1.0.0 e 1.0.1, 25/12/2026)

| Item | Google TV (TCL, Android 12) | Fire TV Stick (Fire OS 7) |
|---|---|---|
| Navegação, reprodução e "Tocando agora" | Funciona | Funciona |
| Descrição aberta | Não testado | Funciona |
| Rolagem de descrição longa na página do episódio | Não testado | Funciona |
| Velocidade e saltos | Funciona | Não testado |
| Áudio fora do app e pausa pela tecla de mídia | Funciona | Funciona |
| Menu de opções | Funciona | Funciona |
| Login, Início e biblioteca | Funciona | Não testado |
| Busca | Funciona | Não testado |
| Botão Informação | Funciona (tecla enviada por ADB) | Não se aplica: o sistema reserva a tecla. Use Menu |

Não testados: podcast em vídeo, assinaturas pagas e fila com vários episódios.
