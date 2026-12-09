// Os fluxos do painel fazem centenas de pedidos; o limite em si é testado em auth e rate-limit.
Object.assign(process.env, {
  THROTTLE_AUTHENTICATED_LIMIT: '100000',
  THROTTLE_INVITATION_LIMIT: '100000',
  THROTTLE_TOKEN_LIMIT: '100000',
  THROTTLE_LOGIN_LIMIT: '100000',
  THROTTLE_LOGIN_IP_LIMIT: '100000',
  THROTTLE_LOGIN_EMAIL_LIMIT: '100000',
  THROTTLE_FORGOT_PASSWORD_LIMIT: '100000',
});
