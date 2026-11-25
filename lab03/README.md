# Relatório de Prática — Docker Compose e Load Balancer com Nginx


**Aluno:** Seu Nome Completo


## Etapa 1: Persistência em Camadas e Docker Compose
- **Saída do `GET /api/status`:**

![](/lab03/assets/etapa1-1.png)
- **Saídas de múltiplas requisições em `GET /api/access`:**
![](/lab03/assets/etapa1-2.png)


## Etapa 2: Load Balancer com Nginx (3 Instâncias)
- **Saída do comando `docker compose ps`:**
![](/lab03/assets/etapa2-1.png)
  
- **Saídas de 6+ requisições em `GET /api/access` via Nginx:**
![](/lab03/assets/etapa2-2.png)



## Análise Teórica e Boas Práticas
1. **Por que foi necessário remover a diretiva `ports` do serviço da aplicação ao escalar para 3 réplicas?**

Esta diretiva serve para vincular uma porta ao container criado. Como queríamos criar 3 réplicas, não seria possível vincular uma única porta a todas as réplicas criadas.

Porém, sem uma porta vinculada, os containers criados não podem ser acessados externamente, apenas pela rede interna do docker. Dessa forma o nginx se torna o único ponto de entrada para a aplicação.
 
2. **Qual o papel do volume persistente no PostgreSQL e da característica *stateless* da API nesse cenário de balanceamento de carga?**

O container da aplicação não consegue armazenar dados de forma persistente, ou seja, uma vez que o container é removido toda as informações são perdidas. O volume criado é independente do container, e permanece mesmo quando o container é removido.  

Uma API Stateless significa que ela não aculula estado entre as requisições que recebe, dessa forma qualquer uma das instâncias da aplicação pode atender uma requisição, pois não depende de um contexto anterior para a sua resposta.

