# Relatório de Prática — Docker Compose e Load Balancer com Nginx


**Aluno:** Seu Nome Completo


## Etapa 1: Persistência em Camadas e Docker Compose
- **Saída do `GET /api/status`:**
![](/lab03/assets/etapa1-1.png)
- **Saídas de múltiplas requisições em `GET /api/access`:**
![](/lab03/assets/etapa1-2.png)


## Etapa 2: Load Balancer com Nginx (3 Instâncias)
- **Saída do comando `docker compose ps`:**
  
- **Saídas de 6+ requisições em `GET /api/access` via Nginx:**
  *(inserir saídas evidenciando os 3 IDs distintos em `handled_by` e a contagem linear)*


## Análise Teórica e Boas Práticas
1. **Por que foi necessário remover a diretiva `ports` do serviço da aplicação ao escalar para 3 réplicas?**
   *(sua resposta)*
2. **Qual o papel do volume persistente no PostgreSQL e da característica *stateless* da API nesse cenário de balanceamento de carga?**
   *(sua resposta)*

