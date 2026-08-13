import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import http from "http";
import { Server } from "socket.io";
import pkg from "whatsapp-web.js";
const { Client, LocalAuth } = pkg;
import qrcode from "qrcode";

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const io = new Server(server, { cors: { origin: "*" } });
  const PORT = 3000;

  // إعداد عميل الواتساب
  const waClient = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
  });

  let currentQR = "";
  let isConnected = false;

  // الاستماع للأحداث من مكتبة الواتساب
  waClient.on('qr', async (qr) => {
    console.log('QR Code generated!');
    try {
      currentQR = await qrcode.toDataURL(qr);
      io.emit('qr_code', currentQR);
      io.emit('status_update', 'WaitingQR');
    } catch (err) {
      console.error('Error generating QR code data URL', err);
    }
  });

  waClient.on('ready', () => {
    console.log('WhatsApp Client is ready!');
    isConnected = true;
    currentQR = "";
    io.emit('status_update', 'Connected');
  });

  waClient.on('disconnected', () => {
    console.log('WhatsApp Client disconnected');
    isConnected = false;
    currentQR = "";
    io.emit('status_update', 'Disconnected');
    // إعادة التشغيل بعد الانقطاع
    waClient.initialize().catch(console.error);
  });

  // محاولة تشغيل الواتساب (قد يفشل إذا كانت بيئة التشغيل تفتقد مكتبات الكروميوم)
  waClient.initialize().catch(e => {
    console.error("Failed to init WhatsApp client (this is expected in some headless environments if missing libnss3):", e);
  });

  // إدارة اتصال الـ WebSockets مع الواجهة الأمامية
  io.on('connection', (socket) => {
    console.log('Frontend connected via Socket.io');
    
    // إرسال الحالة الحالية فور اتصال الواجهة
    if (isConnected) {
      socket.emit('status_update', 'Connected');
    } else if (currentQR) {
      socket.emit('qr_code', currentQR);
      socket.emit('status_update', 'WaitingQR');
    } else {
      socket.emit('status_update', 'Disconnected');
    }

    // استقبال طلب قطع الاتصال
    socket.on('disconnect_wa', async () => {
        try {
            await waClient.logout();
        } catch (e) {
            console.error(e);
        }
        isConnected = false;
        currentQR = "";
        socket.emit('status_update', 'Disconnected');
        waClient.initialize().catch(console.error);
    });
  });

  // API routes
  app.use(express.json());
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development / Static files for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Full-Stack CRM Server running on http://localhost:${PORT}`);
  });
}

startServer();
