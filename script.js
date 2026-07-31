(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");

  const closeMenu = () => {
    mainNav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  menuToggle?.addEventListener("click", () => {
    const open = !mainNav.classList.contains("open");
    mainNav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("menu-open", open);
  });

  $$("#mainNav a").forEach((link) => link.addEventListener("click", closeMenu));

  const progressBar = $("#progressBar");
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (progressBar) progressBar.style.width = `${Math.min(100, percent)}%`;
  };
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  const navLinks = $$("#mainNav a[href^='#']");
  const sections = navLinks.map((link) => $(link.getAttribute("href"))).filter(Boolean);
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-30% 0px -60%", threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));

  const lightbox = $("#lightbox");
  const lightboxImage = $("#lightboxImage");
  const lightboxCaption = $("#lightboxCaption");
  const lightboxClose = $("#lightboxClose");

  $$("[data-lightbox]").forEach((card) => {
    card.addEventListener("click", () => {
      if (!lightbox || !lightboxImage || !lightboxCaption) return;
      lightboxImage.src = card.dataset.lightbox;
      lightboxImage.alt = $("img", card)?.alt || "Ảnh tư liệu";
      lightboxCaption.textContent = card.dataset.caption || "";
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    });
  });
  lightboxClose?.addEventListener("click", () => lightbox.close());
  lightbox?.addEventListener("click", (event) => {
    const rect = lightbox.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) lightbox.close();
  });

  const quizForm = $("#quizForm");
  const quizResult = $("#quizResult");
  const answerKey = {
    q1: {
      answer: "a",
      explanation: "“Nguyễn Sinh Cung” là tên thời niên thiếu, trước khi đổi thành Nguyễn Tất Thành vào năm 1901."
    },
    q2: {
      answer: "b",
      explanation: "Năm 1901, sau khi gia đình trở về Nghệ An, Nguyễn Sinh Cung được đổi tên thành Nguyễn Tất Thành."
    },
    q3: {
      answer: "a",
      explanation: "Ở Huế, Nguyễn Tất Thành học tại Quốc Học Huế — một môi trường học tập quan trọng trong giai đoạn hình thành tư duy."
    },
    q4: {
      answer: "b",
      explanation: "Thời gian ở Huế có ý nghĩa vì giúp Người học tập, quan sát thực tế xã hội và tiếp xúc rõ hơn với bối cảnh đất nước."
    },
    q5: {
      answer: "b",
      explanation: "Ngày 5/6/1911 là mốc Nguyễn Tất Thành rời Bến Nhà Rồng để ra đi tìm đường cứu nước."
    }
  };

  const clearQuestionState = () => {
    $$("fieldset[data-question]", quizForm || document).forEach((fieldset) => {
      fieldset.classList.remove("is-correct", "is-wrong", "is-empty");
      $$("label", fieldset).forEach((label) => label.classList.remove("correct-option", "wrong-option", "is-selected"));
      const feedback = $(".question-feedback", fieldset);
      if (feedback) {
        feedback.classList.remove("visible");
        feedback.innerHTML = "";
      }
    });
  };

  const renderSummary = (score, total, unanswered) => {
    if (!quizResult) return;
    const percent = Math.round((score / total) * 100);
    let heading = "Bạn đã nắm khá chắc phần nội dung này.";
    let tip = "Nếu muốn nhớ lâu hơn, hãy xem lại phần Huế và dòng thời gian.";

    if (score === total) {
      heading = "Rất tốt — bạn trả lời chính xác toàn bộ.";
      tip = "Bạn đã nắm khá vững các mốc nền tảng về Nguyễn Sinh Cung.";
    } else if (score <= 2) {
      heading = "Bạn cần xem lại một số mốc quan trọng.";
      tip = "Đừng học lịch sử kiểu đoán mò. Hãy quay lại các thẻ thông tin và dòng thời gian.";
    }

    if (unanswered > 0) {
      heading = `Bạn còn bỏ trống ${unanswered} câu.`;
      tip = "Hãy chọn đủ đáp án để nhận kết quả trọn vẹn hơn.";
    }

    quizResult.innerHTML = `
      <div class="quiz-result-head">
        <span class="quiz-result-badge">${score}/${total}</span>
        <strong>${heading}</strong>
      </div>
      <div class="quiz-progress"><span style="width:${percent}%"></span></div>
      <div>${percent}% chính xác</div>
      <p class="quiz-tip">${tip}</p>
    `;
  };

  quizForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(quizForm);
    clearQuestionState();

    const questions = Object.keys(answerKey);
    let score = 0;
    let unanswered = 0;

    questions.forEach((key) => {
      const fieldset = $(`fieldset[data-question="${key}"]`, quizForm);
      const feedback = $(`.question-feedback[data-feedback-for="${key}"]`, quizForm);
      const selected = formData.get(key);
      const correctValue = answerKey[key].answer;
      const explanation = answerKey[key].explanation;
      if (!fieldset || !feedback) return;

      const labels = $$("label", fieldset);
      labels.forEach((label) => {
        const input = $("input", label);
        if (!input) return;
        if (input.checked) label.classList.add("is-selected");
        if (input.value === correctValue) label.classList.add("correct-option");
      });

      if (!selected) {
        unanswered += 1;
        fieldset.classList.add("is-empty");
        feedback.classList.add("visible");
        feedback.innerHTML = `<strong>Bạn chưa chọn đáp án.</strong> ${explanation}`;
        return;
      }

      if (selected === correctValue) {
        score += 1;
        fieldset.classList.add("is-correct");
        feedback.classList.add("visible");
        feedback.innerHTML = `<strong>Đúng.</strong> ${explanation}`;
      } else {
        fieldset.classList.add("is-wrong");
        const wrongLabel = $(`input[value="${selected}"]`, fieldset)?.closest("label");
        wrongLabel?.classList.add("wrong-option");
        feedback.classList.add("visible");
        feedback.innerHTML = `<strong>Chưa đúng.</strong> ${explanation}`;
      }
    });

    renderSummary(score, questions.length, unanswered);
  });

  quizForm?.addEventListener("reset", () => {
    window.setTimeout(() => {
      clearQuestionState();
      if (quizResult) quizResult.innerHTML = "";
    }, 0);
  });

  const currentYear = $("#currentYear");
  if (currentYear) currentYear.textContent = new Date().getFullYear();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("service-worker.js").catch(() => {}));
  }
})();
