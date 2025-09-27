const WebSocket = require('ws');
const express = require('express');
const http = require('http');

class RealTimeDataSync {
  constructor() {
    this.app = express();
    this.server = http.createServer(this.app);
    this.wss = new WebSocket.Server({ server: this.server });

    // 客户端连接管理
    this.clients = new Map();
    this.adminClients = new Set();
    this.miniProgramClients = new Set();

    this.setupWebSocketServer();
    this.setupExpressRoutes();
  }

  setupWebSocketServer() {
    this.wss.on('connection', (ws, req) => {
      console.log('🔗 新的WebSocket连接建立');

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          this.handleClientMessage(ws, data);
        } catch (error) {
          console.error('消息解析错误:', error);
          ws.send(JSON.stringify({ type: 'error', message: '消息格式错误' }));
        }
      });

      ws.on('close', () => {
        console.log('🔌 WebSocket连接关闭');
        this.removeClient(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket错误:', error);
        this.removeClient(ws);
      });

      // 发送连接确认
      ws.send(JSON.stringify({
        type: 'connection_established',
        message: '实时数据同步连接已建立',
        timestamp: new Date().toISOString()
      }));
    });
  }

  handleClientMessage(ws, data) {
    const { type, clientType, userId, action, payload } = data;

    switch (type) {
      case 'register':
        this.registerClient(ws, clientType, userId);
        break;

      case 'data_change':
        this.handleDataChange(ws, action, payload);
        break;

      case 'heartbeat':
        ws.send(JSON.stringify({ type: 'heartbeat_ack', timestamp: new Date().toISOString() }));
        break;

      default:
        ws.send(JSON.stringify({ type: 'error', message: '未知消息类型' }));
    }
  }

  registerClient(ws, clientType, userId) {
    const clientInfo = {
      ws,
      clientType, // 'admin' 或 'miniprogram'
      userId,
      connectedAt: new Date().toISOString()
    };

    this.clients.set(ws, clientInfo);

    if (clientType === 'admin') {
      this.adminClients.add(ws);
    } else if (clientType === 'miniprogram') {
      this.miniProgramClients.add(ws);
    }

    console.log(`📱 ${clientType} 客户端注册成功, 用户ID: ${userId}`);

    ws.send(JSON.stringify({
      type: 'registration_success',
      clientType,
      userId,
      message: `${clientType} 客户端注册成功`
    }));
  }

  removeClient(ws) {
    const clientInfo = this.clients.get(ws);
    if (clientInfo) {
      this.adminClients.delete(ws);
      this.miniProgramClients.delete(ws);
      this.clients.delete(ws);
      console.log(`🚫 客户端断开: ${clientInfo.clientType}, 用户ID: ${clientInfo.userId}`);
    }
  }

  handleDataChange(sourceWs, action, payload) {
    const sourceClient = this.clients.get(sourceWs);
    if (!sourceClient) return;

    const changeNotification = {
      type: 'data_sync',
      source: sourceClient.clientType,
      action,
      payload,
      timestamp: new Date().toISOString()
    };

    // 根据数据变更类型决定同步策略
    switch (action) {
      case 'order_created':
      case 'order_updated':
      case 'order_cancelled':
        this.broadcastToAdmins(changeNotification);
        break;

      case 'product_updated':
      case 'product_stock_changed':
        this.broadcastToAll(changeNotification);
        break;

      case 'user_profile_updated':
        this.broadcastToSpecificUser(payload.userId, changeNotification);
        break;

      case 'review_submitted':
      case 'review_approved':
        this.broadcastToAdmins(changeNotification);
        this.broadcastToMiniPrograms(changeNotification);
        break;

      case 'logistics_updated':
        this.broadcastToSpecificUser(payload.userId, changeNotification);
        this.broadcastToAdmins(changeNotification);
        break;

      case 'points_changed':
        this.broadcastToSpecificUser(payload.userId, changeNotification);
        this.broadcastToAdmins(changeNotification);
        break;

      case 'coupon_used':
      case 'coupon_expired':
        this.broadcastToSpecificUser(payload.userId, changeNotification);
        this.broadcastToAdmins(changeNotification);
        break;

      // 🔄 会员系统同步处理
      case 'member_level_updated':
      case 'member_level_added':
      case 'member_level_deleted':
        console.log(`🔄 会员系统同步: ${action}`, payload);
        this.broadcastToMiniPrograms(changeNotification); // 同步到前台
        this.broadcastToAdmins(changeNotification); // 通知后台
        break;

      default:
        this.broadcastToAdmins(changeNotification);
    }
  }

  broadcastToAdmins(data) {
    this.adminClients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
      }
    });
    console.log(`📤 向 ${this.adminClients.size} 个管理端推送数据更新`);
  }

  broadcastToMiniPrograms(data) {
    this.miniProgramClients.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
      }
    });
    console.log(`📤 向 ${this.miniProgramClients.size} 个小程序端推送数据更新`);
  }

  broadcastToAll(data) {
    this.clients.forEach((clientInfo, ws) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
      }
    });
    console.log(`📤 向所有 ${this.clients.size} 个客户端推送数据更新`);
  }

  broadcastToSpecificUser(userId, data) {
    this.clients.forEach((clientInfo, ws) => {
      if (clientInfo.userId === userId && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(data));
      }
    });
    console.log(`📤 向用户 ${userId} 推送专属数据更新`);
  }

  setupExpressRoutes() {
    // 健康检查接口
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        connectedClients: this.clients.size,
        adminClients: this.adminClients.size,
        miniProgramClients: this.miniProgramClients.size,
        uptime: process.uptime()
      });
    });

    // 手动触发数据同步接口
    this.app.post('/sync/trigger', express.json(), (req, res) => {
      const { action, payload } = req.body;

      const changeNotification = {
        type: 'data_sync',
        source: 'api',
        action,
        payload,
        timestamp: new Date().toISOString()
      };

      this.broadcastToAll(changeNotification);

      res.json({
        success: true,
        message: '数据同步已触发',
        affectedClients: this.clients.size
      });
    });

    // 获取连接状态
    this.app.get('/clients/status', (req, res) => {
      const clientsStatus = Array.from(this.clients.values()).map(client => ({
        clientType: client.clientType,
        userId: client.userId,
        connectedAt: client.connectedAt,
        isConnected: client.ws.readyState === WebSocket.OPEN
      }));

      res.json({
        totalClients: this.clients.size,
        adminClients: this.adminClients.size,
        miniProgramClients: this.miniProgramClients.size,
        clients: clientsStatus
      });
    });
  }

  start(port = 8089) {
    this.server.listen(port, () => {
      console.log(`🚀 实时数据同步服务启动成功，端口: ${port}`);
      console.log(`📡 WebSocket端点: ws://localhost:${port}`);
      console.log(`🌐 HTTP端点: http://localhost:${port}`);
    });

    // 定期清理断开的连接
    setInterval(() => {
      this.cleanupDeadConnections();
    }, 30000); // 每30秒清理一次
  }

  cleanupDeadConnections() {
    const deadConnections = [];

    this.clients.forEach((clientInfo, ws) => {
      if (ws.readyState !== WebSocket.OPEN) {
        deadConnections.push(ws);
      }
    });

    deadConnections.forEach(ws => {
      this.removeClient(ws);
    });

    if (deadConnections.length > 0) {
      console.log(`🧹 清理了 ${deadConnections.length} 个断开的连接`);
    }
  }
}

// 启动实时数据同步服务
const syncServer = new RealTimeDataSync();
syncServer.start(8089);

// 导出同步通知函数供外部模块使用
function notifyFrontendSync(action, payload) {
  if (syncServer) {
    syncServer.broadcastDataChange(action, payload);
  }
}

module.exports = { RealTimeDataSync, notifyFrontendSync, syncServer };