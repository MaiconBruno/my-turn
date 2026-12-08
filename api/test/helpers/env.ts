// A API valida o ambiente já no import do AppModule: este arquivo precisa ser importado antes.
Object.assign(process.env, {
  APP_URL: 'http://localhost:47080',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1025',
  MAIL_FROM: 'teste@falqon.test',
  JWT_SECRET: 'segredo-de-teste-com-mais-de-32-caracteres',
  LOG_LEVEL: 'fatal',
});
