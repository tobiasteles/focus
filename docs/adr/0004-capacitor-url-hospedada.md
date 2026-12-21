# 0004 · Capacitor carregando a URL hospedada (Etapa 7)

O app tem API e autenticação no servidor, então não dá para exportá-lo como estático
dentro do APK. No MVP o shell Android carrega a URL do Focus hospedado; offline fica por
conta do service worker e da fila local. Reavaliar se o uso sem internet virar requisito.
