// Este é o microsserviço que expõe a porta gRPC (50051) e implementa a lógica de negócio definida no contrato.

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

// Carregamento do arquivo .proto
const PROTO_PATH = path.resolve(__dirname, '../inventory.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true
});
const inventoryProto = grpc.loadPackageDefinition(packageDefinition).inventory;

// Handlers com a lógica de negócio
const inventoryHandlers = {
  // Implementação do método Unary
  CheckStock: (call, callback) => {
    const productId = call.request.product_id;
    
    // Simulação de busca no banco de dados
    console.log(`[gRPC] Verificando estoque para o produto: ${productId}`);
    const mockStock = { available: true, quantity: 42 };
    
    // O callback retorna (Erro, Resposta)
    callback(null, mockStock);
  },

  // Implementação do método Server Streaming
  StreamProductUpdates: (call) => {
    const category = call.request.category;
    console.log(`[gRPC] Iniciando stream para categoria: ${category}`);
    
    let count = 0;
    const interval = setInterval(() => {
      call.write({ product_id: `prod-${count}`, status: 'Atualizado' });
      count++;
      
      if (count >= 5) {
        clearInterval(interval);
        call.end(); // Encerra a stream do lado do servidor
      }
    }, 1000);
  },

  // Implementação do método Client Streaming: recebe N itens e devolve 1 resumo
  UpdateStockBatch: (call, callback) => {
    let totalProcessed = 0;
    console.log('[gRPC] Recebendo lote de atualizações de estoque...');

    call.on('data', (update) => {
      totalProcessed++;

      // Log a cada 100 itens para evidenciar o processamento em fluxo
      if (totalProcessed % 100 === 0) {
        console.log(`[gRPC] ${totalProcessed} itens processados...`);
      }
    });

    call.on('error', (error) => {
      console.error('[gRPC] Erro ao receber o lote:', error.message);
    });

    call.on('end', () => {
      console.log(`[gRPC] Lote finalizado. Total processado: ${totalProcessed}`);
      callback(null, {
        total_processed: totalProcessed,
        message: `Lote de ${totalProcessed} produtos processado com sucesso`
      });
    });
  },

  // Implementação do método Bidirectional Streaming: responde cada pedido recebido
  ProcessLiveOrders: (call) => {
    console.log('[gRPC] Stream bidirecional de pedidos iniciada');

    call.on('data', (order) => {
      console.log(`[gRPC] Pedido recebido: ${order.order_id} - ${order.product_id} (qtd: ${order.quantity})`);

      const isValid = Boolean(order.order_id) && Boolean(order.product_id) && order.quantity > 0;

      const response = isValid
        ? {
            order_id: order.order_id,
            status: 'APROVADO',
            message: 'Pedido validado e reservado em estoque'
          }
        : {
            order_id: order.order_id || 'desconhecido',
            status: 'RECUSADO',
            message: 'Pedido inválido: product_id é obrigatório e quantity deve ser maior que zero'
          };

      call.write(response);
    });

    call.on('error', (error) => {
      console.error('[gRPC] Erro na stream bidirecional:', error.message);
    });

    call.on('end', () => {
      console.log('[gRPC] Stream bidirecional finalizada pelo cliente');
      call.end();
    });
  }
};

// Inicialização do servidor
function startServer() {
  const server = new grpc.Server();
  server.addService(inventoryProto.InventoryService.service, inventoryHandlers);
  
  server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error(err);
      return;
    }
    console.log(`Servidor de Inventário gRPC rodando na porta ${port}`);
    server.start();
  });
}

startServer();
