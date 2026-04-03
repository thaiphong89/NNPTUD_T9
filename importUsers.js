/**
 * importUsers.js
 * Script import user từ file CSV (username, email)
 * - Tạo password ngẫu nhiên 16 ký tự
 * - Gán role USER
 * - Lưu vào MongoDB
 * - Gửi email thông báo password qua Mailtrap
 *
 * Cách dùng: node importUsers.js [đường dẫn file CSV]
 * Ví dụ:     node importUsers.js users_import.csv
 */

require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const userModel = require('./schemas/users');
const roleModel = require('./schemas/roles');

// ──────────────────────────────────────────────
// CẤU HÌNH MAILTRAP (điền thông tin của bạn)
// ──────────────────────────────────────────────
const MAILTRAP_USER = process.env.MAILTRAP_USER || 'b5b723473f73a6';
const MAILTRAP_PASS = process.env.MAILTRAP_PASS || '****66a2';

// ⚠️  Thay chuỗi bên dưới bằng connection string MongoDB Atlas của bạn
// Ví dụ: 'mongodb+srv://admin:matkhau@cluster0.xxxxx.mongodb.net/NNPTUD-C6'
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/NNPTUD-C6';

// ──────────────────────────────────────────────
// TRANSPORTER MAILTRAP
// ──────────────────────────────────────────────
const transporter = nodemailer.createTransport({
    host: 'sandbox.smtp.mailtrap.io',
    port: 2525,
    auth: {
        user: MAILTRAP_USER,
        pass: MAILTRAP_PASS,
    },
});

// ──────────────────────────────────────────────
// HÀM TẠO PASSWORD NGẪU NHIÊN 16 KÝ TỰ
// ──────────────────────────────────────────────
function generatePassword(length = 16) {
    const chars =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    const bytes = crypto.randomBytes(length);
    for (let i = 0; i < length; i++) {
        password += chars[bytes[i] % chars.length];
    }
    return password;
}

// ──────────────────────────────────────────────
// HÀM GỬI EMAIL THÔNG BÁO MẬT KHẨU
// ──────────────────────────────────────────────
async function sendPasswordEmail(to, username, password) {
    const htmlContent = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Thông tin tài khoản</title>
      <style>
        body { margin: 0; padding: 0; background: #f4f6f9; font-family: 'Segoe UI', Arial, sans-serif; }
        .wrapper { max-width: 560px; margin: 40px auto; }
        .card {
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(0,0,0,0.08);
        }
        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 36px 32px;
          text-align: center;
        }
        .header h1 { color: #fff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; }
        .header p  { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
        .body { padding: 32px; }
        .greeting { font-size: 16px; color: #333; margin-bottom: 20px; }
        .info-box {
          background: #f8f9ff;
          border: 1px solid #e0e4ff;
          border-radius: 8px;
          padding: 20px 24px;
          margin-bottom: 24px;
        }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #e0e4ff; }
        .info-row:last-child { border-bottom: none; }
        .info-label { color: #666; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
        .info-value { color: #333; font-size: 14px; font-weight: 500; }
        .password-value {
          background: #fff;
          border: 2px solid #667eea;
          border-radius: 6px;
          padding: 4px 12px;
          font-family: 'Courier New', monospace;
          font-size: 16px;
          font-weight: 700;
          color: #4a4de7;
          letter-spacing: 2px;
        }
        .warning {
          background: #fff8e1;
          border-left: 4px solid #ffc107;
          border-radius: 4px;
          padding: 12px 16px;
          font-size: 13px;
          color: #795548;
          margin-bottom: 24px;
        }
        .btn {
          display: block;
          width: fit-content;
          margin: 0 auto;
          background: linear-gradient(135deg, #667eea, #764ba2);
          color: #fff;
          text-decoration: none;
          padding: 13px 32px;
          border-radius: 6px;
          font-size: 15px;
          font-weight: 600;
        }
        .footer { text-align: center; padding: 20px 32px; color: #aaa; font-size: 12px; border-top: 1px solid #f0f0f0; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="card">
          <div class="header">
            <h1>🎉 Chào mừng bạn!</h1>
            <p>Tài khoản của bạn đã được tạo thành công</p>
          </div>
          <div class="body">
            <p class="greeting">Xin chào <strong>${username}</strong>,</p>
            <p style="color:#555; font-size:14px; margin-bottom:20px;">
              Dưới đây là thông tin đăng nhập của bạn. Vui lòng đổi mật khẩu ngay sau khi đăng nhập lần đầu.
            </p>

            <div class="info-box">
              <div class="info-row">
                <span class="info-label">👤 Tài khoản</span>
                <span class="info-value">${username}</span>
              </div>
              <div class="info-row">
                <span class="info-label">📧 Email</span>
                <span class="info-value">${to}</span>
              </div>
              <div class="info-row">
                <span class="info-label">🔑 Mật khẩu</span>
                <span class="password-value">${password}</span>
              </div>
            </div>

            <div class="warning">
              ⚠️ <strong>Lưu ý bảo mật:</strong> Đây là mật khẩu được tạo tự động.
              Vui lòng <strong>đổi mật khẩu ngay</strong> sau khi đăng nhập để bảo vệ tài khoản của bạn.
            </div>

            <a class="btn" href="http://localhost:3000">Đăng nhập ngay →</a>
          </div>
          <div class="footer">
            Email này được gửi tự động, vui lòng không trả lời.<br/>
            © 2025 NNPTUD-C6. All rights reserved.
          </div>
        </div>
      </div>
    </body>
    </html>`;

    await transporter.sendMail({
        from: '"NNPTUD-C6 System" <no-reply@nnptud-c6.com>',
        to: to,
        subject: '🔐 Thông tin tài khoản của bạn',
        html: htmlContent,
    });
}

// ──────────────────────────────────────────────
// HÀM ĐỌC FILE CSV
// ──────────────────────────────────────────────
function parseCSV(filePath) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.trim().split(/\r?\n/);
    // Bỏ dòng header (username,email)
    const header = lines[0].split(',').map(h => h.trim().toLowerCase());
    const usernameIdx = header.indexOf('username');
    const emailIdx    = header.indexOf('email');

    if (usernameIdx === -1 || emailIdx === -1) {
        throw new Error('File CSV phải có cột "username" và "email"');
    }

    const users = [];
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const cols = line.split(',').map(c => c.trim());
        users.push({
            username: cols[usernameIdx],
            email:    cols[emailIdx],
        });
    }
    return users;
}

// ──────────────────────────────────────────────
// HÀM CHÍNH
// ──────────────────────────────────────────────
async function main() {
    const csvFile = process.argv[2] || path.join(__dirname, 'users_import.csv');

    if (!fs.existsSync(csvFile)) {
        console.error(`❌  Không tìm thấy file: ${csvFile}`);
        process.exit(1);
    }

    console.log(`📂  Đọc file CSV: ${csvFile}`);
    const usersData = parseCSV(csvFile);
    console.log(`📋  Tìm thấy ${usersData.length} user cần import\n`);

    // Kết nối MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('✅  Kết nối MongoDB thành công\n');

    // Lấy role USER
    let userRole = await roleModel.findOne({ name: { $regex: /^user$/i } });
    if (!userRole) {
        console.log('⚠️  Chưa có role "USER" do dữ liệu mới tinh, hệ thống đang tự động tạo role...');
        userRole = new roleModel({ name: 'USER', description: 'Người dùng cơ bản' });
        await userRole.save();
    }
    console.log(`🔑  Role USER: ${userRole._id}\n`);

    const results = { success: [], skipped: [], failed: [] };

    for (const data of usersData) {
        const { username, email } = data;

        try {
            // Kiểm tra trùng lặp
            const existByUsername = await userModel.findOne({ username });
            const existByEmail    = await userModel.findOne({ email });

            if (existByUsername || existByEmail) {
                const reason = existByUsername ? 'username đã tồn tại' : 'email đã tồn tại';
                console.log(`⏭️   Bỏ qua [${username}] — ${reason}`);
                results.skipped.push({ username, email, reason });
                continue;
            }

            // Tạo password ngẫu nhiên 16 ký tự
            const rawPassword = generatePassword(16);

            // Tạo và lưu user (pre-save hook sẽ hash password)
            const newUser = new userModel({
                username,
                email,
                password: rawPassword,
                role:     userRole._id,
                status:   true,
            });
            await newUser.save();

            // Gửi email thông báo (nếu chưa cấu hình Mailtrap thì bỏ qua)
            if (MAILTRAP_USER && MAILTRAP_PASS) {
                await sendPasswordEmail(email, username, rawPassword);
                console.log(`✅  Import thành công [${username}] → email gửi đến ${email}`);
            } else {
                console.log(`✅  Import thành công [${username}] | password: ${rawPassword} (⚠️  chưa cấu hình Mailtrap, email chưa gửi)`);
            }

            results.success.push({ username, email });

        } catch (err) {
            console.error(`❌  Lỗi khi import [${username}]:`, err.message);
            results.failed.push({ username, email, error: err.message });
        }
    }

    // Tổng kết
    console.log('\n──────────────────────────────────────');
    console.log('📊  KẾT QUẢ IMPORT');
    console.log('──────────────────────────────────────');
    console.log(`  ✅ Thành công : ${results.success.length}`);
    console.log(`  ⏭️  Bỏ qua    : ${results.skipped.length}`);
    console.log(`  ❌ Thất bại   : ${results.failed.length}`);
    console.log('──────────────────────────────────────\n');

    await mongoose.disconnect();
    console.log('🔌  Đã ngắt kết nối MongoDB');
}

main().catch(err => {
    console.error('❌  Lỗi không xử lý được:', err);
    mongoose.disconnect();
    process.exit(1);
});
