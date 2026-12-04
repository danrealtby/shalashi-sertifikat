(function () {
  const cert = document.getElementById("certificate");
  const field = document.getElementById("denom-field");
  const btn = document.getElementById("download-btn");

  if (!cert || !field || !btn) return;

  // Keep a non-empty value so the underline never collapses awkwardly
  field.addEventListener("blur", () => {
    if (!field.textContent.trim()) {
      field.textContent = "400(четыресто) бел.руб.";
    }
  });

  // Prevent rich-text paste; keep plain text only
  field.addEventListener("paste", (e) => {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, text);
  });

  async function downloadPng() {
    if (typeof html2canvas !== "function") {
      alert("Библиотека захвата изображения не загрузилась. Обновите страницу.");
      return;
    }

    const selection = window.getSelection();
    if (selection) selection.removeAllRanges();
    field.blur();

    btn.disabled = true;
    const prevLabel = btn.textContent;
    btn.textContent = "Сохранение…";
    cert.classList.add("capturing");

    // Capture at a fixed design size for a crisp print-ready PNG
    const targetWidth = 1600;
    const rect = cert.getBoundingClientRect();
    const scale = targetWidth / Math.max(rect.width, 1);

    try {
      const canvas = await html2canvas(cert, {
        backgroundColor: "#0C1C10",
        scale: Math.max(scale, 2),
        useCORS: true,
        allowTaint: true,
        logging: false,
        onclone: (doc) => {
          const cloneCert = doc.getElementById("certificate");
          const cloneField = doc.getElementById("denom-field");
          if (cloneCert) cloneCert.classList.add("capturing");
          if (cloneField) {
            cloneField.removeAttribute("contenteditable");
            cloneField.style.caretColor = "transparent";
            cloneField.style.outline = "none";
            cloneField.style.background = "transparent";
            cloneField.style.boxShadow = "none";
          }
        },
      });

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png")
      );
      if (!blob) throw new Error("PNG blob empty");

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sertifikat-shalashi.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Не удалось сохранить изображение. Попробуйте ещё раз.");
    } finally {
      cert.classList.remove("capturing");
      btn.disabled = false;
      btn.textContent = prevLabel;
    }
  }

  btn.addEventListener("click", downloadPng);
})();
