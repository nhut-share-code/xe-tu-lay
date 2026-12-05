/**
 * CẤU HÌNH HỆ THỐNG NHÀ XE QUAN THIỆN
 * ---------------------------------------------------------
 * Sau khi tạo Web App trên Google Apps Script (xem file HUONG-DAN-GOOGLE-SHEET.md),
 * bạn chỉ cần dán đường link Web App (có đuôi /exec) vào dòng GOOGLE_SHEET_WEBAPP_URL bên dưới.
 */
window.QUAN_THIEN_CONFIG = {
  // Dán URL Web App của Google Apps Script vào giữa dấu ngoặc kép "" bên dưới:
  GOOGLE_SHEET_WEBAPP_URL:
    "https://script.google.com/macros/s/AKfycbyINUwj5gg5Rmrh3TNkDoN7kqmxlQF3zflS1zy29wq_piUpGAMLoL5Py4HbvYFa8Qrh/exec",

  // Thông tin liên hệ Nhà Xe Quan Thiện
  BUSINESS_NAME: "Nhà Xe Quan Thiện",
  OWNER_NAME: "Trung Tín",
  HOTLINE_RAW: "0968466174",
  HOTLINE_DISPLAY: "096.8466.174",
  ADDRESS: "Cây Da, Xã Long Hữu, Tỉnh Vĩnh Long",

  // Cấu hình bảng giá & định mức theo Card Visit
  KM_PER_DAY: 350,
  EXTRA_KM_FEE: 2000,
  CARS: {
    VF3: {
      code: "VF3",
      name: "VinFast VF3 - Màu Trắng (4 Chỗ)",
      shortBadge: "VF3 Trắng (4 Chỗ)",
      pricePerDay: 500000,
      perk: "Miễn Phí Sạc",
    },
    VF5: {
      code: "VF5",
      name: "VinFast VF5 - Màu Trắng (5 Chỗ)",
      shortBadge: "VF5 Trắng (5 Chỗ)",
      pricePerDay: 650000,
      perk: "Miễn Phí 80% Pin lúc nhận xe",
    },
  },
};
