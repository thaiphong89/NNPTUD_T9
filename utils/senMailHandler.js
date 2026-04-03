const nodemailer = require("nodemailer");

// Transporter dùng Mailtrap sandbox
const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 2525,
    secure: false,
    auth: {
        user: process.env.MAILTRAP_USER || "b5b723473f73a6",
        pass: process.env.MAILTRAP_PASS || "****66a2",
    },
});

module.exports = {
    // ─── Gửi link reset password ───────────────────────────────────────────
    sendMail: async function (to, url) {
        await transporter.sendMail({
            from: '"NNPTUD-C6" <no-reply@nnptud-c6.com>',
            to: to,
            subject: "🔑 Reset mật khẩu",
            text: "Click vào đây để đổi mật khẩu: " + url,
            html: `<p>Click vào <a href="${url}">đây</a> để đổi mật khẩu.</p>`,
        });
    },

    // ─── Gửi thông tin tài khoản mới (dùng cho import user) ───────────────
    sendPasswordEmail: async function (to, username, password) {
        const html = `
        <!DOCTYPE html>
        <html lang="vi">
        <head>
          <meta charset="UTF-8"/>
          <title>Thông tin tài khoản</title>
          <style>
            body { margin:0; padding:0; background:#f4f6f9; font-family:'Segoe UI',Arial,sans-serif; }
            .wrapper { max-width:560px; margin:40px auto; }
            .card { background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 4px 24px rgba(0,0,0,.08); }
            .header { background:linear-gradient(135deg,#667eea,#764ba2); padding:36px 32px; text-align:center; }
            .header h1 { color:#fff; margin:0; font-size:24px; font-weight:700; }
            .header p  { color:rgba(255,255,255,.85); margin:8px 0 0; font-size:14px; }
            .body { padding:32px; }
            .info-box { background:#f8f9ff; border:1px solid #e0e4ff; border-radius:8px; padding:20px 24px; margin-bottom:24px; }
            table { width:100%; border-collapse:collapse; }
            td { padding:10px 0; border-bottom:1px dashed #e0e4ff; font-size:14px; color:#333; }
            tr:last-child td { border-bottom:none; }
            .label { color:#666; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:.5px; width:110px; }
            .pw { font-family:'Courier New',monospace; font-size:18px; font-weight:700; color:#4a4de7; letter-spacing:2px;
                  background:#fff; border:2px solid #667eea; border-radius:6px; padding:3px 10px; }
            .warning { background:#fff8e1; border-left:4px solid #ffc107; border-radius:4px;
                       padding:12px 16px; font-size:13px; color:#795548; margin-bottom:24px; }
            .btn { display:block; width:fit-content; margin:0 auto; background:linear-gradient(135deg,#667eea,#764ba2);
                   color:#fff; text-decoration:none; padding:13px 32px; border-radius:6px; font-size:15px; font-weight:600; }
            .footer { text-align:center; padding:20px 32px; color:#aaa; font-size:12px; border-top:1px solid #f0f0f0; }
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
                <p style="font-size:15px;color:#333;">Xin chào <strong>${username}</strong>,</p>
                <p style="color:#555;font-size:14px;margin-bottom:20px;">
                  Dưới đây là thông tin đăng nhập. Vui lòng đổi mật khẩu ngay sau khi đăng nhập lần đầu.
                </p>
                <div class="info-box">
                  <table>
                    <tr>
                      <td class="label">👤 Tài khoản</td>
                      <td>${username}</td>
                    </tr>
                    <tr>
                      <td class="label">📧 Email</td>
                      <td>${to}</td>
                    </tr>
                    <tr>
                      <td class="label">🔑 Mật khẩu</td>
                      <td><span class="pw">${password}</span></td>
                    </tr>
                  </table>
                </div>
                <div class="warning">
                  ⚠️ <strong>Lưu ý bảo mật:</strong> Đây là mật khẩu được tạo tự động.
                  Vui lòng <strong>đổi mật khẩu ngay</strong> sau khi đăng nhập để bảo vệ tài khoản.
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
            subject: "🔐 Thông tin tài khoản của bạn",
            html: html,
        });
    }
};