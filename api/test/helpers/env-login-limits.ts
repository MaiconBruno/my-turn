// Importar antes de `helpers/app`: o ambiente é lido quando o AppModule é carregado.
Object.assign(process.env, {
  THROTTLE_LOGIN_LIMIT: '100000',
  THROTTLE_LOGIN_IP_LIMIT: '3',
  THROTTLE_LOGIN_EMAIL_LIMIT: '2',
});
