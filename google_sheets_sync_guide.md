# Hướng dẫn Cấu hình Google Apps Script đồng bộ Form Đặt Lịch

Tệp này chứa mã nguồn **Google Apps Script** và hướng dẫn từng bước để đồng bộ dữ liệu đăng ký từ website của bạn trực tiếp vào Google Sheet.

---

## 1. Mã Google Apps Script
Copy toàn bộ đoạn mã dưới đây để dán vào trình soạn thảo Google Apps Script:

```javascript
/**
 * Trình xử lý sự kiện POST từ Website gửi về
 */
function doPost(e) {
  // ID của Google Sheet của bạn (lấy từ URL)
  var sheetId = "1AOEfROZCb8iRgC4i3we1kcjzG4gRW3jAfeYHXZHaHlg";
  var sheetName = "Sheet1"; // Tên trang tính (sheet) của bạn
  
  try {
    var ss = SpreadsheetApp.openById(sheetId);
    var sheet = ss.getSheetByName(sheetName);
    
    // Nếu không tìm thấy sheet có tên sheetName, sử dụng sheet đầu tiên
    if (!sheet) {
      sheet = ss.getSheets()[0];
    }
    
    // Đọc dữ liệu gửi từ frontend
    var data = JSON.parse(e.postData.contents);
    
    var timestamp = new Date();
    var fullName = data.fullName || "";
    var phone = data.phone || "";
    var service = data.service || "";
    
    // Định dạng dịch vụ dễ đọc hơn
    var serviceText = "";
    if (service === "view") {
      serviceText = 'Xem Sẵn "Glamorosa"';
    } else if (service === "consulting") {
      serviceText = "Tư Vấn Thiết Kế 1-1";
    } else {
      serviceText = service;
    }
    
    // Tạo tiêu đề cột nếu sheet đang trống hoàn toàn
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Thời gian", "Họ và Tên", "Số Điện Thoại", "Dịch Vụ"]);
      // Định dạng in đậm cho dòng tiêu đề
      sheet.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#f3f3f3");
    }
    
    // Ghi dữ liệu xuống dòng tiếp theo
    sheet.appendRow([timestamp, fullName, phone, serviceText]);
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Đồng bộ dữ liệu thành công!"
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: "Có lỗi xảy ra: " + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
```

---

## 2. Hướng dẫn thiết lập trên Google Sheet
Làm theo các bước sau để xuất bản mã này thành một cổng API kết nối với website:

1. **Mở Google Sheet của bạn**:
   - Truy cập liên kết: https://docs.google.com/spreadsheets/d/1AOEfROZCb8iRgC4i3we1kcjzG4gRW3jAfeYHXZHaHlg/edit
2. **Mở Apps Script**:
   - Trên thanh menu của Google Sheet, chọn **Tiện ích mở rộng** (Extensions) > **Apps Script**.
3. **Dán mã**:
   - Xóa toàn bộ mã mặc định có sẵn trong tệp `Code.gs` và dán toàn bộ đoạn mã Apps Script ở phần 1 vào.
   - Nhấp vào nút **Lưu dự án** (biểu tượng đĩa mềm hoặc phím tắt `Ctrl + S` / `Cmd + S`).
4. **Triển khai ứng dụng Web (Deploy)**:
   - Nhấp vào nút **Triển khai** (Deploy) ở góc trên bên phải > Chọn **Triển khai mới** (New deployment).
   - Chọn loại cấu hình là **Ứng dụng web** (Web app) bằng cách nhấn vào biểu tượng bánh răng bên cạnh chữ "Chọn loại" (Select type).
   - Thiết lập cấu hình:
     - *Mô tả (Description):* Đồng bộ Form đặt lịch CAO
     - *Thực thi dưới dạng (Execute as):* **Tôi (Me - Email của bạn)**
     - *Ai có quyền truy cập (Who has access):* **Mọi người (Anyone)** *(Bắt buộc chọn cái này để website có thể gửi thông tin lên mà không cần đăng nhập tài khoản Google)*.
   - Nhấp vào nút **Triển khai** (Deploy).
5. **Cấp quyền truy cập (Authorization)**:
   - Google sẽ hiển thị hộp thoại yêu cầu cấp quyền. Chọn **Cấp quyền truy cập** (Authorize access).
   - Chọn tài khoản Google của bạn.
   - Một cảnh báo "Google chưa xác minh ứng dụng này" sẽ xuất hiện -> Nhấp vào chữ **Nâng cao** (Advanced) ở góc dưới bên trái -> Chọn **Đi tới ... (không an toàn)** ở phía dưới cùng.
   - Nhấp vào **Cho phép** (Allow).
6. **Lấy URL Web App**:
   - Sau khi hoàn tất triển khai, Google sẽ cung cấp cho bạn một **URL Ứng dụng web** (Web app URL) kết thúc bằng `/exec`.
   - Sao chép URL này.

---

## 3. Liên kết với Website
Sau khi đã có URL Web App ở bước 6:
1. Mở file [main.js](file:///Users/kimchithuc/Downloads/CAO--main/main.js).
2. Tìm dòng thứ 2:
   ```javascript
   const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_SCRIPT_WEB_APP_URL';
   ```
3. Thay thế `'YOUR_GOOGLE_SCRIPT_WEB_APP_URL'` bằng URL bạn vừa copy ở bước 6. Ví dụ:
   ```javascript
   const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz.../exec';
   ```
4. Lưu file và tải lại trang web để bắt đầu trải nghiệm!
