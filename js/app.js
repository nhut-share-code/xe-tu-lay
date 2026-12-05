(function () {
  "use strict";

  const CFG = window.QUAN_THIEN_CONFIG;

  // Navigation
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");

  // Modals
  const bookingModal = document.getElementById("bookingModal");
  const closeBookingModalBtn = document.getElementById("closeBookingModalBtn");
  const successModal = document.getElementById("successModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const cardLightbox = document.getElementById("cardLightbox");
  const openCardModalBtn = document.getElementById("openCardModalBtn");
  const cardPreviewTrigger = document.getElementById("cardPreviewTrigger");
  const closeCardModalBtn = document.getElementById("closeCardModalBtn");

  // Form & Live Calculator Elements
  const rentalForm = document.getElementById("rentalForm");
  const pickupDateInput = document.getElementById("pickupDate");
  const returnDateInput = document.getElementById("returnDate");
  const sumCarBadge = document.getElementById("sumCarBadge");
  const sumDays = document.getElementById("sumDays");
  const sumKmLimit = document.getElementById("sumKmLimit");
  const sumPerk = document.getElementById("sumPerk");
  const sumTotalPrice = document.getElementById("sumTotalPrice");
  const formAlert = document.getElementById("formAlert");
  const submitBtn = document.getElementById("submitBtn");
  const submitBtnText = document.getElementById("submitBtnText");

  // Success Summary Elements
  const modalDesc = document.getElementById("modalDesc");
  const modalSummary = document.getElementById("modalSummary");
  const zaloConfirmLink = document.getElementById("zaloConfirmLink");

  // Lock/unlock body scroll when any modal is active
  function syncBodyScrollLock() {
    const anyOpen =
      (bookingModal && !bookingModal.hidden) ||
      (successModal && !successModal.hidden) ||
      (cardLightbox && !cardLightbox.hidden);
    document.body.classList.toggle("modal-open", Boolean(anyOpen));
  }

  // Mobile Menu Toggle
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
      });
    });
  }

  // Open Booking Modal with optional pre-selected Car ("VF3" | "VF5")
  function openBookingModal(carCode) {
    if (navLinks) navLinks.classList.remove("open");
    if (carCode) {
      const radio = document.querySelector('input[name="carModel"][value="' + carCode + '"]');
      if (radio) {
        radio.checked = true;
      }
    }
    clearError();
    updateEstimate();
    if (bookingModal) {
      bookingModal.hidden = false;
      syncBodyScrollLock();
    }
  }

  function closeBookingModal() {
    if (bookingModal) {
      bookingModal.hidden = true;
      syncBodyScrollLock();
    }
  }

  // Bind all ".open-booking-btn" triggers across page & mobile bottom bar
  document.querySelectorAll(".open-booking-btn").forEach(function (el) {
    el.addEventListener("click", function () {
      const carCode = el.getAttribute("data-car");
      openBookingModal(carCode);
    });
  });

  if (closeBookingModalBtn) {
    closeBookingModalBtn.addEventListener("click", closeBookingModal);
  }

  if (bookingModal) {
    bookingModal.addEventListener("click", function (e) {
      if (e.target === bookingModal) {
        closeBookingModal();
      }
    });
  }

  // Helpers
  function formatVND(amount) {
    return amount.toLocaleString("vi-VN") + "đ";
  }

  function formatDateVN(isoStr) {
    if (!isoStr) return "";
    const parts = isoStr.split("-");
    if (parts.length !== 3) return isoStr;
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function getLocalISODate(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + (offsetDays || 0));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
  }

  function initDates() {
    const today = getLocalISODate(0);
    pickupDateInput.min = today;
    returnDateInput.min = today;
    pickupDateInput.value = today;
    returnDateInput.value = today;
  }

  function getSelectedCarCode() {
    const checked = document.querySelector('input[name="carModel"]:checked');
    return checked ? checked.value : "VF3";
  }

  // Calculate rental days (06h00 - 21h00 same day = 1 day)
  function calculateRentalData() {
    const carCode = getSelectedCarCode();
    const car = CFG.CARS[carCode] || CFG.CARS.VF3;

    const pVal = pickupDateInput.value;
    const rVal = returnDateInput.value;
    let days = 1;

    if (pVal && rVal) {
      const pDate = new Date(pVal + "T00:00:00");
      const rDate = new Date(rVal + "T00:00:00");
      const diffMs = rDate.getTime() - pDate.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      days = diffDays >= 0 ? diffDays + 1 : 1;
    }

    const totalKm = days * CFG.KM_PER_DAY;
    const totalPrice = days * car.pricePerDay;

    return {
      car: car,
      days: days,
      totalKm: totalKm,
      totalPrice: totalPrice
    };
  }

  function updateEstimate() {
    if (pickupDateInput.value && returnDateInput.value < pickupDateInput.value) {
      returnDateInput.value = pickupDateInput.value;
    }
    returnDateInput.min = pickupDateInput.value || getLocalISODate(0);

    const calc = calculateRentalData();
    sumCarBadge.textContent = calc.car.shortBadge;
    sumDays.textContent = calc.days + " ngày";
    sumKmLimit.textContent =
      calc.days >= 2
        ? calc.totalKm.toLocaleString("vi-VN") + " km (Cộng dồn " + calc.days + " ngày)"
        : calc.totalKm + " km/ngày";
    sumPerk.textContent = calc.car.perk;
    sumTotalPrice.textContent = formatVND(calc.totalPrice);
  }

  document.querySelectorAll('input[name="carModel"]').forEach(function (radio) {
    radio.addEventListener("change", updateEstimate);
  });
  pickupDateInput.addEventListener("change", updateEstimate);
  returnDateInput.addEventListener("change", updateEstimate);

  function showError(msg) {
    formAlert.textContent = msg;
    formAlert.className = "form-alert error";
    formAlert.hidden = false;
  }

  function clearError() {
    formAlert.hidden = true;
    formAlert.textContent = "";
  }

  function generateBookingCode() {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const rand = Math.floor(100 + Math.random() * 900);
    return "QT-" + dd + mm + "-" + rand;
  }

  // Form Submission -> Google Sheets Web App
  rentalForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearError();

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const pickupDate = pickupDateInput.value;
    const returnDate = returnDateInput.value;
    const pickupTime = document.getElementById("pickupTime").value;
    const routeArea = document.getElementById("routeArea").value;
    const notes = document.getElementById("notes").value.trim();
    const honeypot = (document.getElementById("companyWebsite") || {}).value || "";
    const agreePolicy = document.getElementById("agreePolicy").checked;

    if (!fullName) {
      showError("Vui lòng nhập họ và tên của bạn.");
      document.getElementById("fullName").focus();
      return;
    }

    const cleanPhone = phone.replace(/[\s.\-]/g, "");
    if (!/^0\d{8,10}$/.test(cleanPhone)) {
      showError("Vui lòng nhập số điện thoại hợp lệ (9–11 chữ số, bắt đầu bằng 0).");
      document.getElementById("phone").focus();
      return;
    }

    if (!pickupDate || !returnDate) {
      showError("Vui lòng chọn ngày nhận xe và ngày trả xe.");
      return;
    }

    if (returnDate < pickupDate) {
      showError("Ngày trả xe không được nhỏ hơn ngày nhận xe.");
      return;
    }

    if (!agreePolicy) {
      showError("Vui lòng xác nhận đồng ý quy định di chuyển từ TP.HCM đổ lại.");
      return;
    }

    const calc = calculateRentalData();
    const bookingCode = generateBookingCode();
    const createdAt = new Date().toLocaleString("vi-VN");

    const payload = {
      bookingCode: bookingCode,
      createdAt: createdAt,
      fullName: fullName,
      phone: cleanPhone,
      carModel: calc.car.name,
      pickupDate: formatDateVN(pickupDate),
      returnDate: formatDateVN(returnDate),
      pickupTime: pickupTime,
      rentalDays: String(calc.days),
      kmAllowance: calc.totalKm + " km",
      estimatedTotal: formatVND(calc.totalPrice),
      perk: calc.car.perk,
      routeArea: routeArea,
      notes: notes || "Không có",
      companyWebsite: honeypot,
      clientToken: "QT_WEB_2026"
    };

    submitBtn.disabled = true;
    submitBtnText.textContent = "Đang gửi đăng ký...";

    let savedToSheet = false;
    const scriptUrl = (CFG.GOOGLE_SHEET_WEBAPP_URL || "").trim();

    try {
      if (scriptUrl) {
        const formBody = new URLSearchParams();
        Object.keys(payload).forEach(function (key) {
          formBody.append(key, payload[key]);
        });

        await fetch(scriptUrl, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
          },
          body: formBody.toString()
        });
        savedToSheet = true;
      } else {
        const history = JSON.parse(localStorage.getItem("qt_bookings_backup") || "[]");
        history.unshift(payload);
        localStorage.setItem("qt_bookings_backup", JSON.stringify(history));
      }

      // Close booking modal & open success modal smoothly
      if (bookingModal) bookingModal.hidden = true;
      openSuccessModal(payload, savedToSheet);

      rentalForm.reset();
      initDates();
      updateEstimate();
    } catch (err) {
      console.error("Lỗi gửi dữ liệu:", err);
      showError(
        "Mạng bị gián đoạn khi gửi đơn. Vui lòng thử lại hoặc gọi/nhắn Zalo số " +
          CFG.HOTLINE_DISPLAY +
          " (Anh " +
          CFG.OWNER_NAME +
          ")."
      );
    } finally {
      submitBtn.disabled = false;
      submitBtnText.textContent = "Xác Nhận Gửi Đăng Ký";
    }
  });

  function openSuccessModal(data, savedToSheet) {
    modalDesc.textContent = savedToSheet
      ? "Đơn đặt xe đã được lưu vào danh sách của Nhà Xe Quan Thiện. Anh Trung Tín sẽ gọi xác nhận ngay!"
      : "Phiếu đăng ký đã sẵn sàng! Hãy bấm nút Nhắn Zalo hoặc Gọi Ngay bên dưới để Anh Trung Tín giữ xe cho bạn.";

    modalSummary.innerHTML =
      '<div><strong>Mã đơn:</strong> ' + escapeHtml(data.bookingCode) + "</div>" +
      '<div><strong>Khách hàng:</strong> ' + escapeHtml(data.fullName) + " – " + escapeHtml(data.phone) + "</div>" +
      '<div><strong>Xe thuê:</strong> ' + escapeHtml(data.carModel) + "</div>" +
      '<div><strong>Lịch thuê:</strong> ' +
      escapeHtml(data.pickupDate) +
      " → " +
      escapeHtml(data.returnDate) +
      " (" +
      escapeHtml(data.rentalDays) +
      " ngày, " +
      escapeHtml(data.pickupTime) +
      ")</div>" +
      '<div><strong>Miễn phí:</strong> ' + escapeHtml(data.kmAllowance) + " • " + escapeHtml(data.perk) + "</div>" +
      '<div><strong>Lộ trình:</strong> ' + escapeHtml(data.routeArea) + "</div>" +
      '<div><strong>Tạm tính:</strong> <span class="text-gold">' + escapeHtml(data.estimatedTotal) + "</span></div>";

    const copyText =
      "ĐẶT THUÊ XE - NHÀ XE QUAN THIỆN\n" +
      "- Mã đơn: " + data.bookingCode + "\n" +
      "- Khách hàng: " + data.fullName + " (" + data.phone + ")\n" +
      "- Xe thuê: " + data.carModel + "\n" +
      "- Nhận xe: " + data.pickupDate + " lúc " + data.pickupTime + "\n" +
      "- Trả xe: " + data.returnDate + " (" + data.rentalDays + " ngày)\n" +
      "- Lộ trình: " + data.routeArea + "\n" +
      "- Tạm tính: " + data.estimatedTotal;

    zaloConfirmLink.href = "https://zalo.me/" + CFG.HOTLINE_RAW;
    zaloConfirmLink.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyText).catch(function () {});
      }
    };

    successModal.hidden = false;
    syncBodyScrollLock();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function closeSuccessModal() {
    if (successModal) {
      successModal.hidden = true;
      syncBodyScrollLock();
    }
  }

  if (closeModalBtn) {
    closeModalBtn.addEventListener("click", closeSuccessModal);
  }
  if (successModal) {
    successModal.addEventListener("click", function (e) {
      if (e.target === successModal) closeSuccessModal();
    });
  }

  // Card Visit Lightbox
  function openCardLightbox() {
    if (cardLightbox) {
      cardLightbox.hidden = false;
      syncBodyScrollLock();
    }
  }
  function closeCardLightbox() {
    if (cardLightbox) {
      cardLightbox.hidden = true;
      syncBodyScrollLock();
    }
  }

  if (openCardModalBtn) openCardModalBtn.addEventListener("click", openCardLightbox);
  if (cardPreviewTrigger) cardPreviewTrigger.addEventListener("click", openCardLightbox);
  if (closeCardModalBtn) closeCardModalBtn.addEventListener("click", closeCardLightbox);
  if (cardLightbox) {
    cardLightbox.addEventListener("click", function (e) {
      if (e.target === cardLightbox) closeCardLightbox();
    });
  }

  // Close open modals on Escape key
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (cardLightbox && !cardLightbox.hidden) closeCardLightbox();
      else if (successModal && !successModal.hidden) closeSuccessModal();
      else if (bookingModal && !bookingModal.hidden) closeBookingModal();
    }
  });

  // Boot
  initDates();
  updateEstimate();
})();
