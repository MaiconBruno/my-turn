# 0012 — Scalar, e não Swagger UI, para a documentação da API

- **Status:** aceita
- **Data:** 2026-12-08
- **Fecha:** ponto 8 da seção 13 de `docs/arquitetura.md`, na parte do contrato da API

## Contexto

A arquitetura previa o Swagger UI em `/api/docs`, só em desenvolvimento, para a IA e as pessoas lerem as rotas, os DTOs e as respostas reais ao construir o front. O time decidiu não usar o Swagger UI.

## Decisão

- A documentação da API é servida pelo **Scalar** (`@scalar/nestjs-api-reference`) em `/api/docs`, **só em desenvolvimento**.
- O conteúdo continua sendo o **documento OpenAPI** gerado a partir do código. No Nest, quem gera esse documento é o pacote `@nestjs/swagger` (o `DocumentBuilder` e os decorators `@ApiTags`, `@ApiResponse`, `@ApiProperty`). Ele fica **só como gerador do OpenAPI**: o Swagger UI não é servido.
- O JSON do OpenAPI fica disponível em `/api/docs/openapi.json`, também só em desenvolvimento, para a IA ler direto.

## Alternativas descartadas

| Alternativa | Por que não |
|---|---|
| **Swagger UI** | Decisão do time: o Scalar tem leitura mais clara, busca e exemplos de requisição prontos. |
| **Redoc** | Só leitura, sem testar a requisição pela página. |
| **Escrever o OpenAPI à mão** | Envelhece em relação ao código. O documento precisa sair dos DTOs. |

## Consequências

- Dependências da API: `@nestjs/swagger` (gerador) e `@scalar/nestjs-api-reference` (interface).
- Todo controller continua com `@ApiTags` e `@ApiResponse`: sem eles, o Scalar não tem o que mostrar.
- Em produção, nem `/api/docs` nem o JSON são expostos.
