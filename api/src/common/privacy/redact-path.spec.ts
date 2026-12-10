import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { redactPath } from './redact-path';

describe('redactPath', () => {
  it('RNF04: esconde o token do convite e mantém o resto do caminho', () => {
    expect(redactPath('/api/invitation-links/abc_-123/accept')).toBe(
      '/api/invitation-links/:token/accept',
    );
    expect(redactPath('/api/Invitation-Links/abc')).toBe('/api/Invitation-Links/:token');
    expect(redactPath('/api/invitations/1/resend')).toBe('/api/invitations/1/resend');
  });

  it('RNF31: esconde o token de redefinição de senha', () => {
    expect(redactPath('/api/auth/reset-password/abc_-123?x=1')).toBe(
      '/api/auth/reset-password/:token?x=1',
    );
  });

  it('RNF31: o nome buscado em usuários não vai para o log do Nginx', () => {
    const nginx = readFileSync(join(__dirname, '../../../../web/nginx.conf'), 'utf8');
    const source = /"~(\^\(\?<before_name>.*)" "\$before_name:nome\$after_name";/.exec(nginx)?.[1];
    // O texto do arquivo é a própria expressão: o Nginx usa a sintaxe de grupos do JavaScript.
    const rule = new RegExp(String(source));
    const hide = (url: string) => url.replace(rule, '$<before_name>:nome$<after_name>');

    expect(hide('/api/users?page=1&name=Fulano')).toBe('/api/users?page=1&name=:nome');
    expect(hide('/usuarios?busca=Fulano%20Silva&pagina=2')).toBe('/usuarios?busca=:nome&pagina=2');
    expect(hide('/api/teams?name=Produto')).toBe('/api/teams?name=Produto');
    expect(nginx).toContain('"$request_method $safe_uri"');
  });

  it('RNF31: toda rota da API com :token na URL é mascarada, também no Nginx', () => {
    const root = join(__dirname, '../..');
    const nginx = readFileSync(join(root, '../../web/nginx.conf'), 'utf8');
    const routes = readdirSync(root, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.controller.ts'))
      .flatMap((file) => {
        // Um arquivo pode ter mais de um controller, cada um com o seu prefixo.
        const parts = readFileSync(join(root, file), 'utf8').split("@Controller('").slice(1);
        return parts.flatMap((part) => {
          const base = part.slice(0, part.indexOf("'"));
          return [...part.matchAll(/@(?:Get|Post|Put|Patch)\('([^']*:token[^']*)'\)/g)].map(
            (match) => `/api/${base}/${String(match[1])}`,
          );
        });
      });

    expect(routes.length).toBeGreaterThanOrEqual(4);
    for (const route of routes) {
      expect(redactPath(route.replace(':token', 'segredo'))).not.toContain('segredo');
      expect(nginx).toContain(route.slice(0, route.indexOf(':token')));
    }
  });
});
