const fs = require('fs');
const path = require('path');
const InventoryIntegrationService = require('../../services/InventoryIntegrationService');

// Lote mock fica na raiz do serviço de pedidos
const BATCH_FILE_PATH = path.resolve(__dirname, '../../../lote-produtos.json');

class OrderController {
  constructor() {
    // Em uma arquitetura real, isso seria injetado via DI
    this.inventoryService = new InventoryIntegrationService();
  }

  async createOrder(req, res) {
    try {
      const { productId, amount } = req.body;

      // O controller não sabe que gRPC está sendo usado por baixo dos panos
      const stockStatus = await this.inventoryService.checkStock(productId);

      if (!stockStatus.available || stockStatus.quantity < amount) {
        return res.status(400).json({ error: 'Estoque insuficiente' });
      }

      // Lógica de gravação do pedido omitida...
      return res.status(201).json({ message: 'Pedido criado com sucesso' });

    } catch (error) {
      return res.status(502).json({ error: 'Erro de integração ao processar pedido' });
    }
  }

  async getOrderUpdates(req, res) {
    try {
      const { category } = req.params;

      // A resposta só é enviada quando a stream é encerrada pelo servidor
      const updates = await this.inventoryService.streamProductUpdates(category);

      return res.status(200).json({
        category,
        total: updates.length,
        updates
      });

    } catch (error) {
      return res.status(502).json({ error: 'Erro de integração ao consumir atualizações de estoque' });
    }
  }

  async batchUpdate(req, res) {
    let products;

    try {
      products = JSON.parse(await fs.promises.readFile(BATCH_FILE_PATH, 'utf-8'));
    } catch (error) {
      console.error('[Controller] Erro ao ler o arquivo de lote:', error.message);
      return res.status(500).json({ error: 'Não foi possível ler o lote de produtos' });
    }

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ error: 'Lote de produtos vazio ou inválido' });
    }

    try {
      const summary = await this.inventoryService.updateStockBatch(products);
      return res.status(200).json(summary);

    } catch (error) {
      return res.status(502).json({ error: 'Erro de integração ao processar o lote de estoque' });
    }
  }

  async liveOrders(req, res) {
    const { orders } = req.body || {};

    if (!Array.isArray(orders) || orders.length === 0) {
      return res.status(400).json({ error: 'O campo orders deve ser um array não vazio' });
    }

    try {
      const results = await this.inventoryService.processLiveOrders(orders);

      return res.status(200).json({
        total: results.length,
        results
      });

    } catch (error) {
      return res.status(502).json({ error: 'Erro de integração no processamento dos pedidos ao vivo' });
    }
  }
}

module.exports = OrderController;
