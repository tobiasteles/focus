# Arquitetura

Um único app Next.js (App Router) serve interface, PWA e API. PostgreSQL via Drizzle.
Toda lógica de negócio vive em `src/server/services` (a partir da Etapa 2); rotas e
páginas só orquestram. A IA (Etapa 3+) fica em `src/server/ai`: a chave da Groq nunca
chega ao navegador, o modelo só enxerga dados por ferramentas e qualquer escrita vira
uma ação pendente que o usuário confirma.

Princípios: poucas telas e poucos elementos; atraso não é erro (sem vermelho nem
punição); nada em segundo plano sem autorização explícita; dados do usuário exportáveis
e apagáveis. Datas em `timestamptz`, fuso configurável (padrão America/Sao_Paulo).
