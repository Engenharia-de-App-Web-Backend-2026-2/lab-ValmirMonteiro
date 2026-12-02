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
Attaching to servico-inventario, servico-pedidos
servico-inventario  | Servidor de Inventário gRPC rodando na porta 50051
servico-inventario  | (node:1) DeprecationWarning: Calling start() is no longer necessary. It can be safely omitted.
servico-inventario  | (Use `node --trace-deprecation ...` to show where the warning was created)
servico-pedidos     | Servidor rodando em http://localhost:3000
```

### 3.2 Contêineres Ativos (`docker compose ps`)
Cole a saída completa do comando `docker compose ps` evidenciando os 2 contêineres em execução (`servico-inventario` e `servico-pedidos`):

```text
servico-inventario   lab05-servico-inventario   "docker-entrypoint.s…"   servico-inventario   About a minute ago   Up About a minute   0.0.0.0:50051->50051/tcp, [::]:50051->50051/tcp

servico-pedidos      lab05-servico-pedidos      "docker-entrypoint.s…"   servico-pedidos      About a minute ago   Up About a minute   0.0.0.0:3000->3000/tcp, [::]:3000->3000/tcp
```

### 3.3 Revalidação das 4 Rotas em Contêineres (`http://localhost:3000`)
Marque e anexe a evidência (print ou saída de terminal/curl) comprovando que a comunicação gRPC ocorreu entre os contêineres (`servico-pedidos` ➔ `servico-inventario:50051`):

- [ ] `POST /orders` (Unary)
![](./evidencias/Etapa3-1.png)
- [ ] `GET /orders/updates/:category` (Server Streaming)
![](./evidencias/Etapa3-2.png)
- [ ] `POST /orders/batch-update` (Client Streaming — 1.000 itens)
![](./evidencias/Etapa3-3.png)
- [ ] `POST /orders/live` (Bidirectional Streaming)
![](./evidencias/Etapa3-4.png)

```text
servico-inventario
[gRPC] Verificando estoque para o produto: PROD-0001
[gRPC] Iniciando stream para categoria: eletronicos

servico-pedidos   
[Service] Atualização recebida (eletronicos): prod-0 - Atualizado
[Service] Atualização recebida (eletronicos): prod-1 - Atualizado
[Service] Atualização recebida (eletronicos): prod-2 - Atualizado
[Service] Atualização recebida (eletronicos): prod-3 - Atualizado
[Service] Atualização recebida (eletronicos): prod-4 - Atualizado
[Service] Stream finalizada. Total de eventos: 5
[Service] 100 produtos enviados para o inventário...
[Service] 200 produtos enviados para o inventário...
[Service] 300 produtos enviados para o inventário...
[Service] 400 produtos enviados para o inventário...
[Service] 500 produtos enviados para o inventário...
[Service] 600 produtos enviados para o inventário...
[Service] 700 produtos enviados para o inventário...
[Service] 800 produtos enviados para o inventário...
[Service] 900 produtos enviados para o inventário...
[Service] 1000 produtos enviados para o inventário...

servico-inventario
[gRPC] Recebendo lote de atualizações de estoque...
[gRPC] 100 itens processados...
[gRPC] 200 itens processados...
[gRPC] 300 itens processados...
[gRPC] 400 itens processados...
[gRPC] 500 itens processados...
[gRPC] 600 itens processados...
[gRPC] 700 itens processados...
[gRPC] 800 itens processados...
[gRPC] 900 itens processados...
[gRPC] 1000 itens processados...
[gRPC] Lote finalizado. Total processado: 1000
[gRPC] Stream bidirecional de pedidos iniciada
[gRPC] Pedido recebido: ORD-1 - PROD-0001 (qtd: 2)
[gRPC] Stream bidirecional finalizada pelo cliente

servico-pedidos   
[Service] Resposta ao vivorecebida (ORD-1): APROVADO
[Service] Stream bidirecional finalizada. Total de respostas: 1
```