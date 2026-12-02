# Registro de Evidências — Laboratório gRPC

> **Instruções de preenchimento:** Substitua os blocos marcados com `[...]` pelas saídas reais do seu terminal, respostas JSON do Postman/curl ou prints de tela. Caso utilize imagens, salve-as em uma pasta `evidencias/` dentro do diretório da atividade e referencie-as com `![Descrição](./evidencias/nome-do-arquivo.png)`.

---

## Identificação

| Campo | Informação |
| :--- | :--- |
| **Nome do(a) Aluno(a)** | Valmir Monteiro Júnior |

---

## Etapa 1 — Porta de Entrada REST, Fluxo Unário e Server Streaming

### 1.1 Inicialização Local dos Serviços
Cole abaixo a saída do terminal confirmando o `servico-inventario` escutando na porta `50051` e o `servico-pedidos` na porta `3000`:

![](./evidencias/Etapa1-1.png)
![](./evidencias/Etapa1-2.png)

### 1.2 Validação Unary RPC (`POST /orders` ➔ `CheckStock`)
* **Requisição enviada:** `POST http://localhost:3000/orders`
* **Status HTTP retornado:** `[Ex.: 201 Created]`

```json
{
    "message": "Pedido criado com sucesso"
}
```

### 1.3 Validação Server Streaming (`GET /orders/updates/:category` ➔ `StreamProductUpdates`)
* **Requisição enviada:** `GET http://localhost:3000/orders/updates/[categoria]`
* **Status HTTP retornado:** `[Ex.: 200 OK]`

```json
{
    "category": "eletronicos",
    "total": 5,
    "updates": [
        {
            "product_id": "prod-0",
            "status": "Atualizado"
        },
        {
            "product_id": "prod-1",
            "status": "Atualizado"
        },
        {
            "product_id": "prod-2",
            "status": "Atualizado"
        },
        {
            "product_id": "prod-3",
            "status": "Atualizado"
        },
        {
            "product_id": "prod-4",
            "status": "Atualizado"
        }
    ]
}
```

**Logs do recebimento sequencial no terminal (`servico-pedidos`):**
![](./evidencias/Etapa1-3.png)


---

## Etapa 2 — Client Streaming e Bidirectional Streaming

### 2.1 Geração do Lote Mock (`lote-produtos.json`)
Saída da execução de `node scripts/generate-batch.js`:

```text
✅ Arquivo gerado com sucesso! 1000 produtos salvos em lote-produtos.json
```

### 2.2 Validação Client Streaming (`POST /orders/batch-update` ➔ `UpdateStockBatch`)
* **Requisição enviada:** `POST http://localhost:3000/orders/batch-update`
* **Status HTTP retornado:** `[Ex.: 200 OK]`

```json
{
    "total_processed": 1000,
    "message": "Lote de 1000 produtos processado com sucesso"
}
```

**Logs do servidor (`servico-inventario`):**
![](./evidencias/Etapa2-1.png)
![](./evidencias/Etapa2-2.png)


### 2.3 Validação Bidirectional Streaming (`POST /orders/live` ➔ `ProcessLiveOrders`)
* **Requisição enviada:** `POST http://localhost:3000/orders/live`
* **Status HTTP retornado:** `[Ex.: 200 OK]`

```json
{
    "total": 3,
    "results": [
        {
            "order_id": "ORD-01",
            "status": "RECUSADO",
            "message": "Pedido inválido: product_id é obrigatório e quantity deve ser maior que zero"
        },
        {
            "order_id": "ORD-02",
            "status": "RECUSADO",
            "message": "Pedido inválido: product_id é obrigatório e quantity deve ser maior que zero"
        },
        {
            "order_id": "ORD-03",
            "status": "RECUSADO",
            "message": "Pedido inválido: product_id é obrigatório e quantity deve ser maior que zero"
        }
    ]
}
```

**Logs da troca simultânea de mensagens:**
![](./evidencias/Etapa2-3.png)
![](./evidencias/Etapa2-4.png)

---

## Etapa 3 — Containerização Individual e Orquestração com Docker Compose

### 3.1 Build e Subida do Ambiente (`docker compose up --build`)
Cole abaixo o trecho final dos logs confirmando que ambos os contêineres subiram sem erros e se conectaram à rede `grpc-net`:

```text
[Colar aqui os logs do docker compose up --build]
```

### 3.2 Contêineres Ativos (`docker compose ps`)
Cole a saída completa do comando `docker compose ps` evidenciando os 2 contêineres em execução (`servico-inventario` e `servico-pedidos`):

```text
[Colar aqui a saída do comando: docker compose ps]
```

### 3.3 Revalidação das 4 Rotas em Contêineres (`http://localhost:3000`)
Marque e anexe a evidência (print ou saída de terminal/curl) comprovando que a comunicação gRPC ocorreu entre os contêineres (`servico-pedidos` ➔ `servico-inventario:50051`):

- [ ] `POST /orders` (Unary)
- [ ] `GET /orders/updates/:category` (Server Streaming)
- [ ] `POST /orders/batch-update` (Client Streaming — 1.000 itens)
- [ ] `POST /orders/live` (Bidirectional Streaming)

```text
[Colar aqui os logs do docker compose logs comprovando as chamadas gRPC entre os contêineres]
```

*(Opcional) Print da validação em contêiner:*
`![Evidência Docker Compose](./evidencias/etapa3-docker.png)`

---

## Checklist Final de Entrega

- [ ] `inventory.proto` atualizado com os 4 métodos RPC
- [ ] `servico-inventario/` sem a pasta `node_modules` e com `Dockerfile` próprio
- [ ] `servico-pedidos/` sem a pasta `node_modules` e com `Dockerfile` próprio
- [ ] `docker-compose.yml` na raiz da pasta da atividade
- [ ] `EVIDENCIAS.md` completamente preenchido e commitado na branch principal

---

## Observações / Dificuldades Encontradas *(Opcional)*

`[Descreva brevemente algum problema enfrentado durante o desenvolvimento ou na configuração do Docker/gRPC e como você o resolveu.]`
