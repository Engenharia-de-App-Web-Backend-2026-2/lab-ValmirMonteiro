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
}

module.exports = InventoryIntegrationService;
