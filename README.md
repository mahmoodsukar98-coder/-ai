# نظام إدارة المبيعات الذكي (Tourism CRM) - واجهة المستخدم

هذا المشروع عبارة عن واجهة مستخدم (Frontend) متكاملة لنظام إدارة علاقات العملاء (CRM) مخصص لقطاع السياحة والفنادق، مع واجهات جاهزة للذكاء الاصطناعي (AI) والأتمتة (WhatsApp Automation).

## التقنيات المستخدمة (Frontend)
- React.js (Vite)
- Tailwind CSS (للتصميم والتنسيق)
- Lucide React (للأيقونات)
- Recharts (للرسوم البيانية)

---

# 🛠️ دليل المطور: ربط الخادم الخلفي (Backend Integration Guide)

إلى المطور (Backend Developer) الذي سيستلم هذا المشروع:
الواجهة الأمامية جاهزة تماماً ومصممة لتعمل مع خادم Node.js للتحكم بإرسال رسائل الواتساب أوتوماتيكياً (لحل مشكلة حظر المتصفح عبر نظام Click-to-chat). 

المطلوب هو بناء خادم (Microservice) يقوم بإنشاء جلسة واتساب حقيقية وقراءة "طابور الإرسال" لمعالجته.

## 1. المكتبات المقترحة للخادم (Node.js)
نوصي باستخدام التقنيات التالية لبناء الخادم:
* `express` : لإنشاء الـ API.
* `socket.io` : لإرسال الـ QR Code وحالة الاتصال بشكل لحظي (Real-time) إلى واجهة React.
* `whatsapp-web.js` : المكتبة الأساسية لفتح جلسة الواتساب في الخلفية (Headless Browser).
* `qrcode` : لتحويل نص الـ QR إلى صورة (Data URL) وإرسالها للواجهة.

## 2. آلية العمل المطلوبة (Workflow)

### أ. توليد الـ QR Code والاتصال
في ملف `src/App.tsx`، يوجد State باسم `engineStatus` (يأخذ القيم: Disconnected, WaitingQR, Connected). 
يجب ربط هذا الـ State مع Socket.io كالتالي:

1. عند ضغط المستخدم على "ابدأ عملية الربط"، تقوم الواجهة بإرسال حدث (Event) للخادم.
2. الخادم يقوم بتشغيل `new Client()` من مكتبة whatsapp-web.js.
3. عند استماع الخادم لحدث `qr`، يقوم بإرسال الـ QR (كنص أو صورة) عبر Socket.io للواجهة لتعرضه للمستخدم (بدلاً من الـ Mockup الحالي).
4. عند استماع الخادم لحدث `ready`، يرسل للواجهة حالة `Connected`.

### ب. محرك الإرسال (The Queue Engine)
الواجهة تحتوي على طابور رسائل (Array of objects) باسم `queue`.
1. عند تشغيل الطابور (Start Queue)، يجب أن ترسل الواجهة قائمة الأرقام والرسائل إلى الخادم (أو حفظها في قاعدة بيانات مثل MongoDB/PostgreSQL).
2. الخادم يجب أن يحتوي على `Cron Job` أو نظام `Queue Worker` (مثل BullMQ).
3. **مهم جداً لحماية الحساب (Anti-Ban):** الخادم يجب أن يبرمج لسحب عميل واحد من الطابور، إرسال الرسالة عبر `client.sendMessage(chatId, message)`، ثم عمل **تأخير زمني (Delay)** لمدة 5 دقائق على الأقل قبل إرسال الرسالة التالية.
4. الخادم يرسل تحديثاً (Status Update) للواجهة لتغيير حالة المستلم من "Waiting" إلى "Sent".

## 3. كود مبدئي مقترح للخادم (Boilerplate)

```javascript
const { Client, LocalAuth } = require('whatsapp-web.js');
const express = require('express');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// تهيئة عميل الواتساب مع حفظ الجلسة
const client = new Client({
    authStrategy: new LocalAuth()
});

io.on('connection', (socket) => {
    console.log('Frontend connected');

    client.on('qr', (qr) => {
        // إرسال الرمز للواجهة الأمامية
        socket.emit('qr_code', qr);
    });

    client.on('ready', () => {
        socket.emit('status_update', 'Connected');
    });
});

client.initialize();

server.listen(3001, () => {
    console.log('Backend server running on port 3001');
});
```

## 4. الخطوات المتبقية على مطور الواجهة (Frontend)
بعد أن يتم تجهيز الخادم، يجب استبدال الأزرار الوهمية (Mock buttons) في `src/App.tsx` بأكواد `socket.emit` و `socket.on` للاستماع الفعلي للأحداث القادمة من خادم Node.js.
