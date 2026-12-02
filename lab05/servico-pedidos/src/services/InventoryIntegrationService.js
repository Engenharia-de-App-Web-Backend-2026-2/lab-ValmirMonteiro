const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.resolve(__dirname, '../../inventory.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true
});
const inventoryProto = grpc.loadPackageDefinition(packageDefinition).inventory;

class InventoryIntegrationService {
  constructor() {
    // Instancia o client gRPC
    this.client = new inventoryProto.InventoryService(
    process.env.INVENTORY_HOST || 'localhost:50051',
    grpc.credentials.createInsecure()
);
  }

  /**
   * Encapsula a chamada gRPC baseada em callback em uma Promise
   */
  async checkStock(productId) {
    return new Promise((resolve, reject) => {
      this.client.CheckStock({ product_id: productId }, (error, response) => {
        if (error) {
          console.error('[Service] Erro na comunicação gRPC:', error);
          return reject(new Error('Falha ao comunicar com o serviço de inventário'));
        }
        resolve(response);
      });
    });
  }

  /**
   * Consome a stream de atualizações de produtos de uma categoria.
   * Resolve a Promise apenas quando o servidor encerrar a stream (call.on('end')).
   */
  async streamProductUpdates(category) {
    return new Promise((resolve, reject) => {
      const updates = [];
      const call = this.client.StreamProductUpdates({ category });

      // Cada mensagem recebida do servidor chega aqui, individualmente
      call.on('data', (update) => {
        console.log(`[Service] Atualização recebida (${category}): ${update.product_id} - ${update.status}`);
        updates.push(update);
      });

      call.on('error', (error) => {
        console.error('[Service] Erro na stream gRPC:', error);
        reject(new Error('Falha ao consumir a stream do serviço de inventário'));
      });

      call.on('end', () => {
        console.log(`[Service] Stream finalizada. Total de eventos: ${updates.length}`);
        resolve(updates);
      });
    });
  }

  /**
   * Envia um lote de produtos via Client Streaming e resolve com o resumo consolidado.
   */
  async updateStockBatch(products) {
    return new Promise((resolve, reject) => {
      // No Client Streaming a resposta única chega no callback
      const call = this.client.UpdateStockBatch((error, response) => {
        if (error) {
          console.error('[Service] Erro no envio do lote gRPC:', error);
          return reject(new Error('Falha ao enviar o lote ao serviço de inventário'));
        }
        resolve(response);
      });

      call.on('error', (error) => {
        console.error('[Service] Erro na stream de envio do lote:', error);
        reject(new Error('Falha ao enviar o lote ao serviço de inventário'));
      });

      products.forEach((product, index) => {
        call.write({
          product_id: product.product_id,
          status: product.status,
          quantity_added: product.quantity_added
        });

        if ((index + 1) % 100 === 0) {
          console.log(`[Service] ${index + 1} produtos enviados para o inventário...`);
        }
      });

      call.end(); // Sinaliza ao servidor que o envio terminou
    });
  }

  /**
   * Envia pedidos e recebe as respostas simultaneamente (Bidirectional Streaming).
   */
  async processLiveOrders(orders) {
    return new Promise((resolve, reject) => {
      const results = [];
      const call = this.client.ProcessLiveOrders();

      call.on('data', (response) => {
        console.log(`[Service] Resposta ao vivo recebida (${response.order_id}): ${response.status}`);
        results.push(response);
      });

      call.on('error', (error) => {
        console.error('[Service] Erro na stream bidirecional gRPC:', error);
        reject(new Error('Falha na comunicação bidirecional com o serviço de inventário'));
      });

      call.on('end', () => {
        console.log(`[Service] Stream bidirecional finalizada. Total de respostas: ${results.length}`);
        resolve(results);
      });

      orders.forEach((order) => {
        call.write({
          order_id: order.order_id,
          product_id: order.product_id,
          quantity: order.quantity
        });
      });

      call.end();
    });
  }
}

module.exports = InventoryIntegrationService;
