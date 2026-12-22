# 0005 · Foco de hoje e reorganização sem culpa (Etapa 2)

- **Foco misto:** o usuário fixa até 3 tarefas; as vagas livres recebem _sugestões_ (`src/lib/focus.ts`,
  função pura e testada). Fixar nunca é obrigatório e fixadas além de 3 não são cortadas.
- **Prazo vencido não é erro:** vai para "Para reorganizar" (cor de atenção, não vermelho), com
  Hoje / Amanhã / Semana que vem / Sem data / Soltar. Cada escolha grava um evento neutro em
  `task_events`, base futura para "o que costuma ser adiado" (Etapa 9, com opção de desligar).
- **Começar agora sem IA:** mostra só o próximo passo (subtarefa) e um cronômetro visual. Sessões ficam
  em `task_sessions` e alimentam "estimado vs. realizado". A divisão automática em passos chega com a Groq (Etapa 4).
- **Datas de calendário** (`date`, sem hora) são "YYYY-MM-DD" no fuso do usuário; nada de `Date` solto.
- **Sem novas dependências:** formulários com server actions e HTML nativo.
