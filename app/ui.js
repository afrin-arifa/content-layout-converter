/*
 * Toolbar UI, generated from CLC.modes.groups.
 *
 * A group with one mode is a plain button (Table, DOM Template); a group with
 * several modes is a dropdown whose button shows the group's current choice.
 * Only DOM APIs and textContent are used – no HTML strings.
 */
(function (CLC) {
  "use strict";

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);

    Object.entries(props).forEach(([key, value]) => {
      if (key === "className") {
        node.className = value;
      } else if (key === "text") {
        node.textContent = value;
      } else if (key.startsWith("data-") || key.startsWith("aria-") || key === "role" || key === "type") {
        node.setAttribute(key, value);
      } else {
        node[key] = value;
      }
    });

    children.forEach((child) => node.appendChild(child));

    return node;
  }

  function createToolbar(container, { onSelectMode }) {
    const groups = new Map(); // groupId -> { trigger, label, menu, items: Map(modeId -> button) }
    let openMenu = null;

    function closeMenus() {
      if (openMenu) {
        openMenu.menu.classList.remove("show");
        openMenu.trigger.setAttribute("aria-expanded", "false");
        openMenu = null;
      }
    }

    function toggleMenu(entry) {
      const wasOpen = openMenu === entry;

      closeMenus();

      if (!wasOpen) {
        entry.menu.classList.add("show");
        entry.trigger.setAttribute("aria-expanded", "true");
        openMenu = entry;

        const first =
          entry.menu.querySelector("button.active:not(:disabled)") ||
          entry.menu.querySelector("button:not(:disabled)");

        if (first) {
          first.focus();
        }
      }
    }

    CLC.modes.groups.forEach((group) => {
      if (group.modes.length === 1) {
        const mode = group.modes[0];
        const trigger = el("button", {
          type: "button",
          className: "g-group-btn",
          "data-group": group.id,
          "aria-pressed": "false",
          text: group.label,
        });

        trigger.addEventListener("click", () => {
          closeMenus();
          onSelectMode(mode.id);
        });

        container.appendChild(trigger);
        groups.set(group.id, { trigger, label: null, menu: null, items: new Map([[mode.id, trigger]]) });

        return;
      }

      const label = el("span", { className: "g-dropdown-value" });
      const trigger = el(
        "button",
        {
          type: "button",
          className: "g-group-btn g-dropdown-btn",
          "data-group": group.id,
          "aria-haspopup": "true",
          "aria-expanded": "false",
          title: group.label,
        },
        [
          // The group name is not shown (the selected option identifies the
          // control); it stays as screen-reader text and a tooltip.
          el("span", { className: "g-dropdown-label g-sr-only", text: `${group.label}: ` }),
          label,
          el("span", { className: "g-dropdown-arrow", "aria-hidden": "true", text: "▾" }),
        ],
      );

      const menu = el("div", { className: "g-dropdown-menu", role: "menu" });
      const items = new Map();

      group.modes.forEach((mode) => {
        const item = el(
          "button",
          { type: "button", role: "menuitemradio", "data-mode": mode.id, "aria-checked": "false" },
          [el("span", { text: mode.label }), el("span", { className: "g-menu-tag", text: "no template" })],
        );

        item.addEventListener("click", (event) => {
          event.stopPropagation();
          closeMenus();
          trigger.focus();
          onSelectMode(mode.id);
        });

        items.set(mode.id, item);
        menu.appendChild(item);
      });

      const entry = { trigger, label, menu, items };

      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        toggleMenu(entry);
      });

      menu.addEventListener("keydown", (event) => {
        const buttons = [...menu.querySelectorAll("button:not(:disabled)")];
        const index = buttons.indexOf(document.activeElement);

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const step = event.key === "ArrowDown" ? 1 : -1;
          buttons[(index + step + buttons.length) % buttons.length].focus();
        }
      });

      container.appendChild(el("div", { className: "g-dropdown" }, [trigger, menu]));
      groups.set(group.id, entry);
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".g-dropdown")) {
        closeMenus();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && openMenu) {
        const { trigger } = openMenu;

        closeMenus();
        trigger.focus();
      }
    });

    const TAGS = { missing: "no template", pending: "pending", unavailable: "unavailable" };

    function applyStatus(node, status) {
      const missing = Boolean(TAGS[status]);

      node.classList.toggle("is-missing", missing);
      node.classList.toggle("is-pending", status === "pending");
      node.classList.toggle("is-unavailable", status === "unavailable");
      node.dataset.status = status;

      const tag = node.querySelector(".g-menu-tag");

      if (tag) {
        tag.textContent = TAGS[status] || "";
      }

      // An unavailable component can't be picked for this website.
      if (node.getAttribute("role") === "menuitemradio") {
        node.disabled = status === "unavailable";
        node.setAttribute("aria-disabled", String(status === "unavailable"));
      }
    }

    /*
     * state: app state; statusOf(modeId) -> "ready" | "missing" | "pending" |
     * "unavailable" | "loading" for the selected site.
     */
    function update(state, statusOf) {
      groups.forEach((entry, groupId) => {
        const group = CLC.modes.getGroup(groupId);
        const choice = state.choices[groupId];
        const active = state.activeGroup === groupId;

        entry.trigger.classList.toggle("active", active);

        if (!entry.menu) {
          entry.trigger.setAttribute("aria-pressed", String(active));
          applyStatus(entry.trigger, statusOf(choice));
          return;
        }

        const chosen = group.modes.find((mode) => mode.id === choice);

        entry.label.textContent = chosen.shortLabel || chosen.label;
        applyStatus(entry.trigger, statusOf(choice));

        entry.items.forEach((item, modeId) => {
          item.classList.toggle("active", modeId === choice);
          item.setAttribute("aria-checked", String(modeId === choice));
          applyStatus(item, statusOf(modeId));
        });
      });
    }

    return { update, closeMenus };
  }

  /*
   * Website picker: a button (the current website, a dot for configured / pending)
   * that opens a panel with a search box and the websites in their groups
   * (Configured, Templates pending) with counts. The native <select> stays the
   * value the app reads and listens to: picking a website sets it and fires
   * "change"; a change made elsewhere (state restore, tests) updates the button.
   * Keyboard: Enter / Space / ↓ open; type to search; ↑ ↓ move; Enter picks; Esc closes.
   */
  function createSitePicker(select) {
    const dot = el("span", { className: "g-site-dot", "aria-hidden": "true" });
    const name = el("span", { className: "g-site-name" });
    const trigger = el(
      "button",
      { type: "button", className: "g-site-trigger", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-labelledby": "siteLabel siteValue" },
      [dot, name, el("span", { className: "g-site-chevron", "aria-hidden": "true", text: "▾" })],
    );
    const search = el("input", { type: "search", className: "g-site-search", placeholder: "Search websites…", "aria-label": "Search websites", autocomplete: "off", spellcheck: false });
    const list = el("div", { className: "g-site-list", role: "listbox", id: "siteList", "aria-label": "Websites" });
    const empty = el("div", { className: "g-site-empty", text: "No website matches" });
    const panel = el("div", { className: "g-site-panel" }, [el("div", { className: "g-site-search-wrap" }, [search]), list, empty]);
    const wrap = el("div", { className: "g-site-picker" }, [trigger, panel]);
    let options = [];
    let active = -1;

    name.id = "siteValue";
    select.classList.add("g-sr-only");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");
    select.after(wrap);

    const isOpen = () => panel.classList.contains("show");
    const current = () => select.selectedOptions[0] || null;

    function update() {
      const option = current();

      name.textContent = option ? option.textContent : "Choose a website";
      dot.className = `g-site-dot is-${(option && option.dataset.status) || "configured"}`;
      trigger.title = option && option.dataset.status === "pending" ? "Templates not configured yet" : "";
    }

    function setActive(index) {
      options.forEach((item, n) => item.classList.toggle("is-active", n === index));
      active = index;

      if (options[index]) {
        search.setAttribute("aria-activedescendant", options[index].id);
        options[index].scrollIntoView({ block: "nearest" });
      } else {
        search.removeAttribute("aria-activedescendant");
      }
    }

    function build() {
      const query = search.value.trim().toLowerCase();

      list.textContent = "";
      options = [];

      [...select.querySelectorAll("optgroup")].forEach((group) => {
        const members = [...group.querySelectorAll("option")].filter((option) => option.textContent.toLowerCase().includes(query));

        if (!members.length) {
          return;
        }

        list.appendChild(el("div", { className: "g-site-group", role: "presentation" }, [
          el("span", { text: group.label }),
          el("span", { className: "g-site-count", text: String(members.length) }),
        ]));

        members.forEach((option) => {
          const selected = option.selected;
          const item = el("div", {
            className: `g-site-option is-${option.dataset.status || "configured"}${selected ? " is-selected" : ""}`,
            role: "option",
            id: `site-option-${option.value}`,
            "aria-selected": String(selected),
            "data-value": option.value,
          }, [
            el("span", { className: "g-site-dot", "aria-hidden": "true" }),
            el("span", { className: "g-site-option-name", text: option.textContent }),
            ...(option.dataset.status === "pending" ? [el("span", { className: "g-menu-tag g-site-tag", text: "pending" })] : []),
            el("span", { className: "g-site-check", "aria-hidden": "true", text: selected ? "✓" : "" }),
          ]);

          item.addEventListener("mousedown", (event) => event.preventDefault());
          item.addEventListener("click", () => pick(option.value));
          item.addEventListener("mousemove", () => setActive(options.indexOf(item)));
          list.appendChild(item);
          options.push(item);
        });
      });

      empty.hidden = options.length > 0;
      setActive(Math.max(0, options.findIndex((item) => item.classList.contains("is-selected"))));
    }

    function open() {
      search.value = "";
      build();
      panel.classList.add("show");
      trigger.setAttribute("aria-expanded", "true");
      search.focus();
    }

    function close(focusTrigger = false) {
      panel.classList.remove("show");
      trigger.setAttribute("aria-expanded", "false");

      if (focusTrigger) {
        trigger.focus();
      }
    }

    function pick(value) {
      close(true);

      if (select.value !== value) {
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }

      update();
    }

    trigger.addEventListener("click", () => (isOpen() ? close() : open()));
    trigger.addEventListener("keydown", (event) => {
      if (["ArrowDown", "Enter", " "].includes(event.key) && !isOpen()) {
        event.preventDefault();
        open();
      }
    });
    search.addEventListener("input", build);
    search.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (options.length) {
          setActive((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (options[active]) {
          pick(options[active].dataset.value);
        }
      } else if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      } else if (event.key === "Tab") {
        close();
      }
    });
    document.addEventListener("mousedown", (event) => {
      if (isOpen() && !wrap.contains(event.target)) {
        close();
      }
    });
    select.addEventListener("change", update);

    update();

    return { update, open, close };
  }

  CLC.ui = { createToolbar, createSitePicker };
})((window.CLC = window.CLC || {}));
