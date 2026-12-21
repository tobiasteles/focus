# 0002 · Autenticação com Better Auth

E-mail e senha, sessão em cookie, adaptador Drizzle. Escolhida por ser mantida
ativamente, integrar com Next.js e Drizzle e não exigir serviço externo.
`ALLOW_SIGNUP=false` fecha o cadastro depois de criada a conta pessoal.
Cada tabela de dados leva `user_id` (o app nasce pronto para multiusuário).
