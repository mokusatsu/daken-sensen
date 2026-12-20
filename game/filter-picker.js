"use strict";

const FilterPicker = (() => {
  let dialog;

  function bind(button, label, entries, onSelect) {
    function setValue(value, name) {
      button.value = value;
      button.textContent = label + "　" + name;
    }
    button.form?.addEventListener("reset", () => setValue("", "すべて"));
    button.addEventListener("click", () => {
      if (!dialog) {
        dialog = document.createElement("dialog");
        dialog.className = "filter-picker";
        dialog.setAttribute("aria-labelledby", "filter-picker-title");
        dialog.innerHTML = `<header><h2 id="filter-picker-title"></h2>
          <form method="dialog"><button type="submit" aria-keyshortcuts="Escape">閉じる</button></form></header>
          <div class="filter-options"></div>`;
        document.body.append(dialog);
      }
      dialog.querySelector("h2").textContent = label;
      const options = [["", "すべて"], ...entries].map(([value, name]) => {
        const option = document.createElement("button");
        option.type = "button";
        option.textContent = name;
        option.setAttribute("aria-pressed", String(button.value === value));
        option.addEventListener("click", () => {
          dialog.close();
          if (button.value === value) return;
          setValue(value, name);
          onSelect();
        });
        return option;
      });
      dialog.querySelector(".filter-options").replaceChildren(...options);
      button.focus({preventScroll: true});
      dialog.showModal();
      dialog.querySelector('[aria-pressed="true"]').focus();
    });
  }

  return {bind};
})();
