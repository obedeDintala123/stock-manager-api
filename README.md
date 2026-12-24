# Stock Manager API

<p align="center">
  <img src="site/public/stock-manager-logo.svg" alt="Stock Manager API" width="250" />
</p>

API REST para gestão de produtos, armazéns, níveis de estoque e movimentos de estoque. Construída com NestJS, TypeORM e PostgreSQL.

## Requisitos

- Node.js compatível com NestJS 12
- pnpm
- PostgreSQL 19 (local ou via Docker Compose)
- Docker

## Configuração

Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/obedeDintala123/stock-manager-api.git
cd stock-manager-api
```

Instale as dependências e crie o arquivo de ambiente a partir do exemplo:

```bash
pnpm install
cp .env.example .env
```

Preencha `.env` com as credenciais do PostgreSQL. `DB_*` é usado pela aplicação; `POSTGRES_*` configura o container do banco quando se usa Docker Compose.

| Variável | Descrição |
| --- | --- |
| `DB_HOST` | Host do PostgreSQL visto pela aplicação |
| `DB_PORT` | Porta do PostgreSQL vista pela aplicação |
| `DB_USERNAME` | Utilizador do banco |
| `DB_PASSWORD` | Senha do banco |
| `DB_DATABASE` | Nome do banco |
| `POSTGRES_USER` | Utilizador criado no container PostgreSQL |
| `POSTGRES_PASSWORD` | Senha criada no container PostgreSQL |
| `POSTGRES_DB` | Banco criado no container PostgreSQL |
| `PORT` | Porta HTTP da API (padrão: `3001`) |
| `LOW_STOCK_THRESHOLD` | Quantidade máxima para um nível ser considerado stock baixo (exemplo: `10`) |

### PostgreSQL com Docker Compose

Configure os valores `POSTGRES_*` e `DB_*` no `.env`. Para a aplicação executada localmente, use `DB_HOST=localhost` e `DB_PORT=5433`, conforme o mapeamento do Compose. Para executar também o serviço `app` pelo Compose, o host do banco é `postgres` e a porta é `5432`.

```bash
docker compose up -d postgres
```

Para iniciar aplicação e banco pelos containers:

```bash
docker compose up --build
```

A API no Compose é exposta na porta `3001` do host.

## Executar a API

```bash
# desenvolvimento
pnpm start:dev

# execução normal
pnpm start

# compilar para produção
pnpm build
pnpm start:prod
```

Por padrão, a API escuta em `http://localhost:3001` e usa o prefixo `/api/v1`.

## Documentação da API

A referência interativa Scalar está disponível em:

```text
http://localhost:3001/docs
```

## Recursos e rotas

Todas as rotas abaixo usam o prefixo `/api/v1`.

| Recurso | Rotas |
| --- | --- |
| Produtos | `POST /products`, `GET /products`, `GET /products/:id`, `PATCH /products/:id`, `DELETE /products/:id` |
| Armazéns | `POST /warehouses`, `GET /warehouses`, `GET /warehouses/:id`, `PATCH /warehouses/:id`, `DELETE /warehouses/:id` |
| Níveis de estoque | `GET /stock-levels`, `GET /stock-levels/low-stock`, `GET /stock-levels/:id`, `GET /stock-levels/product/:productId`, `GET /stock-levels/warehouse/:warehouseId` |
| Movimentos | `POST /stock-movement/create/entry`, `POST /stock-movement/create/exit`, `POST /stock-movement/create/transfer`, `GET /stock-movement`, `GET /stock-movement/:id`, `GET /stock-movement/product/:productId`, `GET /stock-movement/warehouse/:warehouseId` |

As rotas de listagem aceitam `page` e `limit`. `GET /stock-levels/low-stock` retorna os níveis cuja quantidade é menor ou igual a `LOW_STOCK_THRESHOLD` e inclui os dados do produto; configure essa variável no `.env` (por exemplo, `LOW_STOCK_THRESHOLD=10`). A listagem de movimentos também aceita o filtro `type` (`IN`, `OUT` ou `TRANSFER`). Os corpos das requisições e os códigos de resposta estão descritos na documentação Scalar.

Exemplo da rota de stock baixo:

```http
GET /api/v1/stock-levels/low-stock?page=1&limit=10
```

A resposta é paginada no formato `{ data, total, page, limit, totalPages }`. A definição OpenAPI, incluindo os parâmetros, a resposta e os possíveis erros, está disponível em `/docs`.

## Testes e qualidade

```bash
pnpm test
pnpm lint
```

### Executar a collection Postman

A collection `stock-manager.postman_collection.json` testa os endpoints de produtos, armazéns, níveis de estoque e movimentos. Também envia duas saídas de estoque em simultâneo e verifica que uma é aceite (`201`), a outra recebe conflito (`409`) e o saldo não fica negativo.

Pré-requisitos:

- Postman CLI instalado e disponível no `PATH` (`postman --version`);
- PostgreSQL configurado no `.env` e em execução;
- API em execução, por exemplo com `pnpm start:dev`.

Com a API no endereço padrão (`http://localhost:3001`), execute:

```bash
postman collection run stock-manager.postman_collection.json
```

Para usar outra URL base:

```bash
postman collection run stock-manager.postman_collection.json \
  --env-var baseUrl=http://localhost:3002/api/v1
```

A collection cria produtos, armazéns e movimentos no banco para exercitar os fluxos. Os registros associados aos movimentos permanecem no banco após a execução, pois a API não oferece remoção de movimentos ou níveis de estoque. Execute-a apenas num banco de desenvolvimento ou teste, nunca num banco de produção.

## Persistência

O TypeORM está configurado com `synchronize: true`, que sincroniza o schema das entidades ao iniciar a aplicação. Avalie migrações antes de usar essa configuração em produção.
