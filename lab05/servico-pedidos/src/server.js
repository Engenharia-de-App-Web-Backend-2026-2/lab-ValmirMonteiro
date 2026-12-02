
const express = require('express');
const OrderController = require('./interfaces/controllers/OrderController');

const app = express();
const PORT = 3000;

app.use(express.json());

const orderController = new OrderController();

app.post('/orders', (req, res) => {
  orderController.createOrder(req, res);
});

app.get('/orders/updates/:category', (req, res) => {
  orderController.getOrderUpdates(req, res);
});

app.post('/orders/batch-update', (req, res) => {
  orderController.batchUpdate(req, res);
});

app.post('/orders/live', (req, res) => {
  orderController.liveOrders(req, res);
});

// Rota de teste
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Servidor de pedidos funcionando!'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
