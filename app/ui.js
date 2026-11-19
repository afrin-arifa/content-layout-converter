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

  CLC.ui = { createToolbar };
})((window.CLC = window.CLC || {}));
