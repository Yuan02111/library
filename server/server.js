const express = require('express');
const app = express();
const fs = require('fs');
const path = require('path');
const PORT = 3001;

// 跨域配置（必须包含OPTIONS方法）
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// 解析JSON请求体
app.use(express.json());

// 数据文件初始化
const DATA_FILE = path.join(__dirname, 'data.json');
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ users: [], reservations: [], loginLogs: [] }, null, 2));
}
const readData = () => JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
const writeData = (data) => fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));

// 1. 获取所有预约数据（管理员接口）
app.get('/api/reservations', (req, res) => {
  const data = readData();
  res.json({ 
    success: true, 
    data: data.reservations 
  });
});

// 2. 获取所有用户数据（管理员接口）
app.get('/api/users', (req, res) => {
  const data = readData();
  res.json({ 
    success: true, 
    data: data.users 
  });
});

// 3. 获取所有登录日志数据（管理员接口）
app.get('/api/login-logs', (req, res) => {
  const data = readData();
  res.json({ 
    success: true, 
    data: data.loginLogs 
  });
});

// 4. 用户提交预约接口
app.post('/api/reservations', (req, res) => {
  try {
    const newReservation = req.body;
    // 补充预约ID和默认状态
    const reservationWithId = {
      id: `res-${Date.now()}`, // 用时间戳生成唯一ID
      status: "待使用", // 默认状态
      ...newReservation
    };

    // 读取现有数据并添加新预约
    const data = readData();
    data.reservations.push(reservationWithId);
    writeData(data);

    res.json({
      success: true,
      message: "预约成功",
      data: reservationWithId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "预约失败：" + error.message
    });
  }
});

// 5. 取消预约接口
app.put('/api/reservations/:id/cancel', (req, res) => {
  try {
    const { id } = req.params;
    const data = readData();
    const reservationIndex = data.reservations.findIndex(item => item.id === id);
    if (reservationIndex === -1) {
      return res.status(404).json({ success: false, message: "预约记录不存在" });
    }

    data.reservations[reservationIndex].status = "已取消";
    writeData(data);

    res.json({
      success: true,
      message: "取消预约成功",
      data: data.reservations[reservationIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "取消预约失败：" + error.message });
  }
});

// 6. 签到接口
app.put('/api/reservations/:id/signin', (req, res) => {
  try {
    const { id } = req.params;
    const data = readData();
    const reservationIndex = data.reservations.findIndex(item => item.id === id);
    if (reservationIndex === -1) {
      return res.status(404).json({ success: false, message: "预约记录不存在" });
    }

    data.reservations[reservationIndex].status = "已完成";
    data.reservations[reservationIndex].signInTime = new Date().toLocaleString();
    writeData(data);

    res.json({
      success: true,
      message: "签到成功",
      data: data.reservations[reservationIndex]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "签到失败：" + error.message });
  }
});

// 7. 定时校验爽约（每1分钟执行一次）
// server/server.js 中替换原定时校验逻辑
setInterval(() => {
  try {
    const data = readData();
    const now = new Date();
    let isUpdated = false;

    data.reservations.forEach((res, index) => {
      if (res.status !== "待使用") return;

      // 适配“yyyy/m/d”格式的日期解析
      const [year, month, day] = res.date.split('/').map(Number);
      // 适配“hh:mm”格式的结束时间
      const [endHour, endMinute] = res.time.end.split(':').map(Number);
      // 构造预约结束时间（月份从0开始）
      const reservationEndTime = new Date(year, month - 1, day, endHour, endMinute);

      // 调试：打印当前时间和预约结束时间
      console.log(`[爽约校验] 当前时间：${now.toLocaleString()}，预约结束时间：${reservationEndTime.toLocaleString()}`);

      // 当前时间 > 预约结束时间 → 标记为爽约
      if (now > reservationEndTime) {
        data.reservations[index].status = "已爽约";
        isUpdated = true;
      }
    });

    if (isUpdated) {
      writeData(data);
      console.log(`[${new Date().toLocaleString()}] 自动标记爽约完成，更新了${data.reservations.filter(r => r.status === "已爽约").length}条记录`);
    }
  } catch (error) {
    console.error("爽约校验失败：", error);
  }
}, 60 * 1000);
// server/server.js 中新增（在现有接口后）
// 8. 用户注册接口
app.post('/api/register', (req, res) => {
  try {
    const { studentId, password, name } = req.body;
    const data = readData();
    
    // 校验学号是否已存在
    if (data.users.some(user => user.studentId === studentId)) {
      return res.status(400).json({ success: false, message: "该学号已注册" });
    }

    const newUser = {
      id: `user-${Date.now()}`,
      studentId,
      password, // 实际项目需加密存储，此处简化
      name,
      createTime: new Date().toLocaleString()
    };
    data.users.push(newUser);
    writeData(data);

    res.json({ success: true, message: "注册成功", data: newUser });
  } catch (error) {
    res.status(500).json({ success: false, message: "注册失败：" + error.message });
  }
});

// 9. 用户登录接口
app.post('/api/login', (req, res) => {
  try {
    const { studentId, password } = req.body;
    const data = readData();
    const user = data.users.find(u => u.studentId === studentId && u.password === password);
    
    if (!user) {
      return res.status(401).json({ success: false, message: "学号或密码错误" });
    }

    // 登录日志记录（可选）
    data.loginLogs.push({
      id: `log-${Date.now()}`,
      studentId,
      name: user.name,
      loginTime: new Date().toLocaleString()
    });
    writeData(data);

    res.json({ success: true, message: "登录成功", data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: "登录失败：" + error.message });
  }
});

// 启动服务
app.listen(PORT, () => {
  console.log(`✅ 后端API服务启动成功：http://localhost:${PORT}`);
  console.log(`🔄 爽约自动校验已开启（每1分钟执行一次）`);
});