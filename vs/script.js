"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // ======= تمييز الرابط النشط في الهيدر =======
  const currentPath = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav a[href]").forEach((a) => {
    const href = a.getAttribute("href");
    if (!href) return;
    // طابق الملف الحالي فقط (يتجاهل الاستعلامات/#)
    const file = href.split("?")[0].split("#")[0];
    if (file === currentPath) a.classList.add("active");
  });

  // ======= ظل للهيدر عند التمرير =======
  const header = document.querySelector("header");
  if (header) {
    const applyShadow = () => {
      header.style.boxShadow =
        window.scrollY > 50 ? "0 2px 10px rgba(0,0,0,0.12)" : "none";
    };
    applyShadow();
    window.addEventListener("scroll", applyShadow, { passive: true });
  }

  // ======= قائمة الموبايل (زر ☰) =======
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector("nav ul");
  if (menuToggle && navMenu) {
    const toggleMenu = () => {
      navMenu.classList.toggle("show");
      // تحسين الوصولية
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", (!expanded).toString());
    };
    menuToggle.addEventListener("click", toggleMenu);
    menuToggle.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleMenu();
      }
    });
  }

  // ======= حركات بسيطة للبطاقات =======
  document.querySelectorAll(".car-card, .brand-card").forEach((card) => {
    card.addEventListener("mouseenter", () => {
      card.style.transform = "translateY(-4px)";
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "translateY(0)";
    });
  });

  // ======= نموذج اتصل بنا =======
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("شكراً على رسالتك! سنتواصل معك قريباً.");
      contactForm.reset();
    });
  }

  // ======= نموذج الحجز + تحديث الأسعار =======
  const carSelect = document.getElementById("carSelect");
  const bookingForm = document.getElementById("booking-form");

  function formatUSD(n) {
    // تنسيق ثابت بالدولار + كلمة دولار
    return Number(n || 0).toLocaleString("en-US") + " $ دولار";
  }

  function updatePrice() {
    try {
      if (!carSelect) return;
      const opt = carSelect.options[carSelect.selectedIndex];
      const price = Number(opt?.value || 0);
      // لو data-tax غير موجودة نحسب 15%
      const tax =
        Number(opt?.getAttribute("data-tax")) ||
        Math.round(price * 0.15);
      const total = price + tax;

      const priceEl = document.getElementById("car-price");
      const taxEl = document.getElementById("tax-amount");
      const totalEl = document.getElementById("total-amount");

      if (priceEl) priceEl.textContent = formatUSD(price);
      if (taxEl) taxEl.textContent = formatUSD(tax);
      if (totalEl) totalEl.textContent = formatUSD(total);
    } catch (err) {
      // منع توقف بقية السكربتات إذا حدث خطأ غير متوقع
      console.error("updatePrice error:", err);
    }
  }

  // نكشف الدالة عالمياً لو عندك onchange="updatePrice()" في HTML
  window.updatePrice = updatePrice;

  if (carSelect) {
    // تحديث عند تغيير الاختيار
    carSelect.addEventListener("change", updatePrice);
    // تحديث أولي عند فتح الصفحة
    updatePrice();
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const emailInput = document.getElementById("email");
      const email = (emailInput?.value || "").trim().toLowerCase();

      if (!email.endsWith("@gmail.com")) {
        alert("يجب استخدام بريد Gmail (example@gmail.com)");
        emailInput?.focus();
        return;
      }

      alert("تم حجز السيارة بنجاح! سيتم التواصل معك لتأكيد التفاصيل.");
      bookingForm.reset();

      // بعض المتصفحات تُعيد تحديد القيم بعد reset في حدث لاحق
      // نؤخر التحديث ليتوافق مع الحالة الجديدة للمكوّنات
      setTimeout(updatePrice, 0);
    });
  }

  // تحديث إضافي عند رجوع الصفحة من الخلف (bfcache)
  window.addEventListener("pageshow", () => {
    if (carSelect) updatePrice();
  });
});
