/*!
 * HakiUI — vanilla behaviour layer
 *
 * Progressive enhancement for the components that need JS. Pair with
 * hakiui.css and drop in with a plain script tag — no bundler required:
 *
 *   <link rel="stylesheet" href="hakiui.css" />
 *   <script src="hakiui.js" defer></script>
 *
 * Everything is opt-in via data attributes and wires up on DOMContentLoaded.
 * Call HakiUI.init(root) again after injecting markup dynamically; handlers
 * are idempotent, so re-initialising the same nodes is safe.
 *
 * Components that are pure CSS (button, badge, alert, input, progress, table,
 * switch, checkbox, radio, tooltip, breadcrumbs, skeleton, spinner) need
 * nothing from this file.
 */
(function (global) {
  "use strict";

  /* @haki-standalone-runtime */

  var INIT_FLAG = "__hakiBound";

  /** Bind once per element per behaviour, so init() can run repeatedly. */
  function once(el, key, fn) {
    var store = el[INIT_FLAG] || (el[INIT_FLAG] = {});
    if (store[key]) return false;
    store[key] = true;
    fn();
    return true;
  }

  function each(root, selector, fn) {
    Array.prototype.forEach.call(root.querySelectorAll(selector), fn);
  }

  // ---------------------------------------------------------------- motion
  // Exit recipes key off [data-state="closed"]; the node stays rendered until
  // the longest running animation/transition on it (or its children) ends.
  function cssMs(list) {
    return String(list || "0s").split(",").map(function (v) {
      v = v.trim();
      return v.slice(-2) === "ms" ? parseFloat(v) : parseFloat(v) * 1000;
    });
  }
  function longest(el) {
    var cs = getComputedStyle(el);
    var max = 0;
    [["animationDuration", "animationDelay"], ["transitionDuration", "transitionDelay"]].forEach(function (pair) {
      var d = cssMs(cs[pair[0]]), w = cssMs(cs[pair[1]]);
      d.forEach(function (ms, i) { max = Math.max(max, (ms || 0) + (w[i % w.length] || 0)); });
    });
    return max;
  }
  function motionMs(el) {
    if (!el || typeof getComputedStyle !== "function") return 0;
    var max = longest(el);
    Array.prototype.forEach.call(el.children, function (child) { max = Math.max(max, longest(child)); });
    return max ? max + 40 : 0;
  }
  function reveal(el) {
    if (!el) return;
    clearTimeout(el.__hakiHideTimer);
    el.setAttribute("data-state", "open");
    el.hidden = false;
  }
  function conceal(el, done) {
    if (!el || el.hidden || el.getAttribute("data-state") === "closed") return;
    el.setAttribute("data-state", "closed");
    var ms = motionMs(el);
    function finish() {
      if (el.getAttribute("data-state") !== "closed") return;
      el.hidden = true;
      if (done) done();
    }
    if (ms) el.__hakiHideTimer = setTimeout(finish, ms);
    else finish();
  }
  function isOpen(el) { return !el.hidden && el.getAttribute("data-state") !== "closed"; }

  // Overlay menus (Menu, Model Selector) live inside overflow:auto docs
  // shells. Portaling to body + position:fixed keeps them unclipped, matching
  // the React Dropdown / DatePicker behaviour.
  var THEME_VARS = [
    "--ui-primary", "--ui-primary-rgb", "--ui-gradient", "--ui-primary-bg",
    "--ui-on-primary", "--haki-accent-ink", "--haki-accent-soft",
    "--ui-font", "--ui-radius", "--bg", "--bg-soft", "--surface", "--border",
    "--input", "--text", "--text-muted", "--hover",
  ];
  // UI styles (src/presets.css) set --haki-style-* and --haki-radius-*
  // variables and scope their rules by data-haki-style, so a portaled popup
  // copies both the variables and the theme attributes.
  var STYLE_VARS = [
    "--haki-radius-sm", "--haki-radius-control", "--haki-radius-card", "--haki-radius-panel",
    "--haki-shadow-menu", "--haki-border-hover", "--haki-border-active",
    "--haki-style-surface-bg", "--haki-style-surface-filter", "--haki-style-surface-border",
    "--haki-style-surface-shadow", "--haki-style-overlay-bg", "--haki-style-overlay-filter",
    "--haki-style-control-bg", "--haki-style-control-border", "--haki-style-control-shadow",
    "--haki-style-control-shadow-hover", "--haki-style-control-shadow-active",
    "--haki-style-control-transform-hover", "--haki-style-control-transform-active",
    "--haki-style-primary-bg", "--haki-style-input-bg", "--haki-style-input-shadow",
    "--haki-style-focus-outline", "--haki-style-label-transform", "--haki-style-label-tracking",
    "--haki-style-label-weight", "--haki-style-font-display", "--haki-style-text-shadow",
  ];
  var THEME_ATTRS = ["data-haki-style", "data-haki-palette", "data-haki-accent", "data-haki-refract", "data-haki-contrast"];
  function copyThemeVars(fromEl, toEl) {
    var cs = getComputedStyle(fromEl);
    THEME_VARS.concat(STYLE_VARS).forEach(function (name) {
      var value = cs.getPropertyValue(name).trim();
      if (value) toEl.style.setProperty(name, value);
    });
    THEME_ATTRS.forEach(function (name) {
      var owner = fromEl.closest("[" + name + "]");
      if (owner) toEl.setAttribute(name, owner.getAttribute(name) || "");
      else toEl.removeAttribute(name);
    });
  }
  function disclosurePlacement(container) {
    var cls = container.className || "";
    if (cls.indexOf("--top-end") !== -1) return "top-end";
    if (cls.indexOf("--top-start") !== -1 || cls.indexOf("--top") !== -1) return "top";
    if (cls.indexOf("--bottom-end") !== -1) return "bottom-end";
    return "bottom-start";
  }
  function placeFixedPopup(trigger, popup, prefer) {
    copyThemeVars(trigger, popup);
    if (popup.parentNode !== document.body) {
      popup.__hakiHome = popup.parentNode;
      popup.__hakiNext = popup.nextSibling;
      document.body.appendChild(popup);
    }
    popup.style.position = "fixed";
    popup.style.zIndex = "9999";
    popup.style.right = "auto";
    popup.style.bottom = "auto";
    popup.style.margin = "0";
    var rect = trigger.getBoundingClientRect();
    var w = popup.offsetWidth;
    var h = popup.offsetHeight;
    var gap = 4;
    var pad = 8;
    var end = prefer === "bottom-end" || prefer === "top-end";
    var preferTop = prefer === "top" || prefer === "top-end" || prefer === "top-start";
    var left = end ? rect.right - w : rect.left;
    var top = preferTop ? rect.top - h - gap : rect.bottom + gap;
    if (!preferTop && top + h > window.innerHeight - pad && rect.top - h - gap >= pad) top = rect.top - h - gap;
    if (preferTop && top < pad && rect.bottom + h + gap <= window.innerHeight - pad) top = rect.bottom + gap;
    top = Math.min(Math.max(pad, top), Math.max(pad, window.innerHeight - h - pad));
    left = Math.min(Math.max(pad, left), Math.max(pad, window.innerWidth - w - pad));
    popup.style.top = top + "px";
    popup.style.left = left + "px";
  }
  function restorePopup(popup) {
    if (!popup) return;
    popup.style.position = "";
    popup.style.zIndex = "";
    popup.style.right = "";
    popup.style.bottom = "";
    popup.style.margin = "";
    popup.style.top = "";
    popup.style.left = "";
    THEME_VARS.forEach(function (name) { popup.style.removeProperty(name); });
    var home = popup.__hakiHome;
    if (!home) return;
    if (popup.__hakiNext && popup.__hakiNext.parentNode === home) home.insertBefore(popup, popup.__hakiNext);
    else home.appendChild(popup);
    popup.__hakiHome = null;
    popup.__hakiNext = null;
  }

  // ------------------------------------------------------------------ tabs
  //
  // <div data-haki-tabs>
  //   <div class="haki-tabs__list" role="tablist">
  //     <button class="haki-tabs__tab" data-haki-tab="one" aria-selected="true">One</button>
  //   </div>
  //   <div class="haki-tabs__panel" data-haki-panel="one">…</div>
  // </div>
  //
  // Control it from outside with data-value on the container: set the attribute
  // to switch tabs; a click or key writes it and fires hakiui:tabchange.
  function initTabs(root) {
    each(root, "[data-haki-tabs]", function (container) {
      once(container, "tabs", function () {
        var tabs = container.querySelectorAll("[data-haki-tab]");
        var panels = container.querySelectorAll("[data-haki-panel]");
        var list = container.querySelector(".haki-tabs__list");
        var indicator = null;
        if (list && tabs.length) {
          indicator = document.createElement("span");
          indicator.className = "haki-indicator haki-tabs__indicator";
          indicator.setAttribute("aria-hidden", "true");
          list.appendChild(indicator);
          container.setAttribute("data-haki-indicator", "");
        }
        function place() {
          var current = container.querySelector('[data-haki-tab][aria-selected="true"]');
          if (!indicator || !current) return;
          indicator.style.setProperty("--haki-ind-x", current.offsetLeft + "px");
          indicator.style.setProperty("--haki-ind-w", current.offsetWidth + "px");
        }
        if (indicator && typeof ResizeObserver === "function") new ResizeObserver(place).observe(list);

        function select(id) {
          Array.prototype.forEach.call(tabs, function (tab) {
            var active = tab.getAttribute("data-haki-tab") === id;
            tab.setAttribute("aria-selected", active ? "true" : "false");
            tab.setAttribute("tabindex", active ? "0" : "-1");
          });
          Array.prototype.forEach.call(panels, function (panel) {
            panel.hidden = panel.getAttribute("data-haki-panel") !== id;
          });
          place();
        }
        function announce(id) {
          container.dispatchEvent(
            new CustomEvent("hakiui:tabchange", { detail: { id: id } }),
          );
        }
        function choose(id) {
          var changed = !container.querySelector('[data-haki-tab="' + id + '"][aria-selected="true"]');
          select(id);
          if (container.hasAttribute("data-value")) container.setAttribute("data-value", id);
          if (changed) announce(id);
        }
        if (typeof MutationObserver === "function") {
          new MutationObserver(function () {
            var id = container.getAttribute("data-value");
            if (id !== null) select(id);
          }).observe(container, { attributes: true, attributeFilter: ["data-value"] });
        }

        Array.prototype.forEach.call(tabs, function (tab, index) {
          tab.setAttribute("role", "tab");
          tab.addEventListener("click", function () {
            choose(tab.getAttribute("data-haki-tab"));
          });
          // Arrows, Home and End move between tabs, matching the ARIA pattern.
          tab.addEventListener("keydown", function (event) {
            var to = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1
              : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : null;
            if (to === null) return;
            event.preventDefault();
            var next = tabs[(to + tabs.length) % tabs.length];
            next.focus();
            choose(next.getAttribute("data-haki-tab"));
          });
        });

        var initial = container.getAttribute("data-value");
        if (initial === null) {
          var first = container.querySelector('[data-haki-tab][aria-selected="true"]') || tabs[0];
          initial = first && first.getAttribute("data-haki-tab");
        }
        select(initial);
        announce(initial);
      });
    });
  }

  // ------------------------------------------------------------- accordion
  //
  // <div class="haki-accordion" data-haki-accordion>            (add
  //   <div class="haki-accordion__item">                         data-haki-accordion="single"
  //     <button class="haki-accordion__trigger">Title</button>   to auto-close siblings)
  //     <div class="haki-accordion__panel" hidden>Body</div>
  function initAccordion(root) {
    each(root, "[data-haki-accordion]", function (container) {
      once(container, "accordion", function () {
        var single = container.getAttribute("data-haki-accordion") === "single";
        var triggers = container.querySelectorAll(".haki-accordion__trigger");

        Array.prototype.forEach.call(triggers, function (trigger) {
          var panel = trigger.nextElementSibling;
          if (!panel) return;
          var open = trigger.getAttribute("aria-expanded") === "true";
          trigger.setAttribute("aria-expanded", open ? "true" : "false");
          panel.hidden = !open;

          trigger.addEventListener("click", function () {
            var nowOpen = trigger.getAttribute("aria-expanded") !== "true";
            if (nowOpen && single) {
              Array.prototype.forEach.call(triggers, function (other) {
                if (other === trigger) return;
                other.setAttribute("aria-expanded", "false");
                if (other.nextElementSibling) other.nextElementSibling.hidden = true;
              });
            }
            trigger.setAttribute("aria-expanded", nowOpen ? "true" : "false");
            panel.hidden = !nowOpen;
          });
        });
      });
    });
  }

  // ----------------------------------------------------------------- modal
  //
  // <button data-haki-modal-open="confirm">Open</button>
  // <div class="haki-modal" id="confirm" hidden> … [data-haki-modal-close] … </div>
  function initModal(root) {
    each(root, "[data-haki-modal-open]", function (trigger) {
      once(trigger, "modalOpen", function () {
        trigger.addEventListener("click", function () {
          var modal = document.getElementById(
            trigger.getAttribute("data-haki-modal-open"),
          );
          if (modal) openModal(modal, trigger);
        });
      });
    });

    each(root, ".haki-modal", function (modal) {
      once(modal, "modal", function () {
        modal.addEventListener("click", function (event) {
          if (
            event.target.closest("[data-haki-modal-close]") ||
            event.target.classList.contains("haki-modal__backdrop")
          ) {
            closeModal(modal);
          }
        });
      });
    });
  }

  var lastModalTrigger = null;

  function openModal(modal, trigger) {
    lastModalTrigger = trigger || null;
    reveal(modal);
    document.body.style.overflow = "hidden";
    var focusable = modal.querySelector(
      "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
    );
    if (focusable) focusable.focus();
  }

  function closeModal(modal) {
    conceal(modal);
    document.body.style.overflow = "";
    if (lastModalTrigger) lastModalTrigger.focus();
    lastModalTrigger = null;
  }

  // -------------------------------------------------------------- dropdown
  //
  // <div class="haki-dropdown" data-haki-dropdown>
  //   <button data-haki-dropdown-trigger>Select…</button>
  //   <div data-haki-dropdown-menu hidden>
  //     <button data-haki-dropdown-item="a">Option A</button>
  // Same rules as src/lib/list-keys.ts.
  function listKeyIndex(key, labels, current, typed) {
    var count = labels.length;
    if (!count) return null;
    if (key === "ArrowDown") return current < 0 ? 0 : (current + 1) % count;
    if (key === "ArrowUp") return current < 0 ? count - 1 : (current - 1 + count) % count;
    if (key === "Home") return 0;
    if (key === "End") return count - 1;
    if (key.length !== 1) return null;
    var now = Date.now();
    if (now - typed.at > 500) typed.text = "";
    if (key === " " && !typed.text) return null;
    typed.text += key.toLowerCase();
    typed.at = now;
    var repeated = typed.text.split("").every(function (c) { return c === typed.text[0]; });
    var query = repeated ? typed.text[0] : typed.text;
    var from = repeated ? current + 1 : Math.max(current, 0);
    for (var step = 0; step < count; step++) {
      var index = (from + step) % count;
      if (labels[index].trim().toLowerCase().indexOf(query) === 0) return index;
    }
    return Math.max(current, 0);
  }

  function initDropdown(root) {
    each(root, "[data-haki-dropdown]", function (container) {
      once(container, "dropdown", function () {
        var trigger = container.querySelector("[data-haki-dropdown-trigger]");
        var menu = container.querySelector("[data-haki-dropdown-menu]");
        if (!trigger || !menu) return;
        var field = container.querySelector("[data-haki-dropdown-input]");
        var label = container.querySelector("[data-haki-dropdown-value]");
        var initialValue = field ? field.value : null;

        function select(value, text) {
          if (label) label.textContent = text;
          container.setAttribute("data-value", value);
          if (field) field.value = value;
          each(menu, "[data-haki-dropdown-item]", function (item) {
            var on = item.getAttribute("data-haki-dropdown-item") === value;
            if (on) item.setAttribute("aria-current", "true");
            else item.removeAttribute("aria-current");
            item.setAttribute("aria-selected", on ? "true" : "false");
          });
        }

        if (field && field.form) {
          field.form.addEventListener("reset", function (event) {
            queueMicrotask(function () {
              if (event.defaultPrevented) return;
              each(menu, "[data-haki-dropdown-item]", function (item) {
                if (item.getAttribute("data-haki-dropdown-item") === initialValue) {
                  select(initialValue, item.textContent.trim());
                }
              });
            });
          });
        }

        function close() {
          conceal(menu);
          trigger.setAttribute("aria-expanded", "false");
        }
        function open() {
          closeAllDropdowns();
          reveal(menu);
          trigger.setAttribute("aria-expanded", "true");
        }

        trigger.setAttribute("aria-haspopup", "listbox");
        trigger.setAttribute("aria-expanded", "false");
        menu.setAttribute("role", "listbox");
        if (!menu.hasAttribute("aria-label") && !menu.hasAttribute("aria-labelledby")) {
          menu.setAttribute("aria-label", trigger.getAttribute("aria-label") || "Options");
        }
        each(menu, "[data-haki-dropdown-item]", function (item) {
          item.setAttribute("role", "option");
          item.setAttribute("aria-selected", item.getAttribute("aria-current") === "true" ? "true" : "false");
        });
        menu.hidden = true;

        trigger.addEventListener("click", function (event) {
          event.stopPropagation();
          if (!isOpen(menu)) {
            open();
            if (event.detail === 0) {
              var first = optionItems()[Math.max(selectedIndex(), 0)];
              if (first) first.focus();
            }
          } else close();
        });

        // Arrows, Home, End and type-to-find, as in the React and Svelte Dropdown.
        var typed = { text: "", at: 0 };
        function optionItems() {
          return Array.prototype.slice.call(menu.querySelectorAll("[data-haki-dropdown-item]:not(:disabled)"));
        }
        function selectedIndex() {
          return optionItems().map(function (item) { return item.getAttribute("aria-current") === "true"; }).indexOf(true);
        }
        container.addEventListener("keydown", function (event) {
          if (trigger.disabled || event.ctrlKey || event.metaKey || event.altKey) return;
          var open_ = isOpen(menu);
          if (event.key === "Tab" || event.key === "Escape") {
            if (!open_) return;
            if (menu.contains(document.activeElement)) trigger.focus();
            close();
            return;
          }
          var items = optionItems();
          var labels = items.map(function (item) { return item.textContent; });
          var focused = items.indexOf(document.activeElement);
          var selected = selectedIndex();
          var next = !open_ && selected >= 0 && (event.key === "ArrowDown" || event.key === "ArrowUp")
            ? selected
            : listKeyIndex(event.key, labels, focused >= 0 ? focused : selected, typed);
          if (next === null) return;
          event.preventDefault();
          if (!open_) open();
          if (items[next]) items[next].focus();
        });

        each(container, "[data-haki-dropdown-item]", function (item) {
          item.addEventListener("click", function () {
            var value = item.getAttribute("data-haki-dropdown-item");
            select(value, item.textContent.trim());
            trigger.focus();
            close();
            container.dispatchEvent(
              new CustomEvent("hakiui:change", { detail: { value: value } }),
            );
          });
        });

        container.__hakiCloseDropdown = close;
      });
    });
  }

  function closeAllDropdowns() {
    each(document, "[data-haki-dropdown]", function (el) {
      if (el.__hakiCloseDropdown) el.__hakiCloseDropdown();
    });
  }

  // ------------------------------------------------- input password reveal
  //
  // <button data-haki-password-toggle="pw">Show</button> next to <input id="pw">
  function initPasswordToggle(root) {
    each(root, "[data-haki-password-toggle]", function (button) {
      once(button, "password", function () {
        button.addEventListener("click", function () {
          var input = document.getElementById(
            button.getAttribute("data-haki-password-toggle"),
          );
          if (!input) return;
          var reveal = input.type === "password";
          input.type = reveal ? "text" : "password";
          button.setAttribute("aria-pressed", reveal ? "true" : "false");
        });
      });
    });
  }

  function initWorkflowStepper(root) {
    if (typeof hakiStandalone === "undefined") return;
    each(root, "[data-haki-workflow-stepper]", function (list) {
      once(list, "workflowStepper", function () {
        var items = Array.from(list.children).filter(function (item) {
          return item.classList.contains("haki-workflow-stepper__item");
        });
        var active = hakiStandalone.clampWorkflowStep(Number(list.getAttribute("data-active-step")), items.length);
        function update() {
          list.setAttribute("data-active-step", String(active));
          items.forEach(function (item, index) {
            var state = hakiStandalone.workflowStepState(index, active);
            item.setAttribute("data-state", state);
            if (state === "current") item.setAttribute("aria-current", "step");
            else item.removeAttribute("aria-current");
            var status = item.querySelector(".haki-workflow-stepper__status");
            if (status) status.textContent = state === "complete" ? "Completed" : state === "current" ? "Current step" : "Upcoming";
          });
        }
        items.forEach(function (item, index) {
          var button = item.querySelector("button.haki-workflow-stepper__step");
          if (!button) return;
          button.addEventListener("click", function () {
            if (button.disabled || index === active) return;
            active = index;
            update();
            list.dispatchEvent(new CustomEvent("hakiui:change", { detail: { activeStep: active }, bubbles: true }));
          });
        });
        update();
      });
    });
  }

  // --------------------------------------------------------------- stepper
  //
  // <div data-haki-stepper data-min="0" data-max="99" data-step="1">
  //   <button data-haki-stepper-dec>−</button>
  //   <input data-haki-stepper-input value="1" />
  //   <button data-haki-stepper-inc>+</button>
  function initStepper(root) {
    each(root, "[data-haki-stepper]", function (container) {
      once(container, "stepper", function () {
        var input = container.querySelector("[data-haki-stepper-input]");
        if (!input) return;
        var min = Number(container.getAttribute("data-min"));
        var max = Number(container.getAttribute("data-max"));
        var step = Number(container.getAttribute("data-step")) || 1;
        if (isNaN(min)) min = -Infinity;
        if (isNaN(max)) max = Infinity;

        function nudge(delta) {
          var next = (Number(input.value) || 0) + delta;
          next = Math.min(max, Math.max(min, next));
          input.value = String(next);
          container.dispatchEvent(
            new CustomEvent("hakiui:change", { detail: { value: next } }),
          );
        }

        var dec = container.querySelector("[data-haki-stepper-dec]");
        var inc = container.querySelector("[data-haki-stepper-inc]");
        if (dec) dec.addEventListener("click", function () { nudge(-step); });
        if (inc) inc.addEventListener("click", function () { nudge(step); });
      });
    });
  }

  // ------------------------------------------------------ AI primitives
  // Shared disclosure behaviour for Menu and Model Selector. The trigger and
  // content remain ordinary, accessible HTML when JS is unavailable.
  function initDisclosure(root, selector, key) {
    each(root, selector, function (container) {
      once(container, key, function () {
        var trigger = container.querySelector("[data-haki-disclosure-trigger]");
        var content = container.querySelector("[data-haki-disclosure-content]");
        if (!trigger || !content) return;
        var prefer = disclosurePlacement(container);
        function reposition() { if (isOpen(content)) placeFixedPopup(trigger, content, prefer); }
        function close() {
          trigger.setAttribute("aria-expanded", "false");
          window.removeEventListener("resize", reposition);
          window.removeEventListener("scroll", reposition, true);
          conceal(content, function () { restorePopup(content); });
          if (content.hidden) restorePopup(content);
        }
        function open() {
          closeAllDisclosures();
          reveal(content);
          placeFixedPopup(trigger, content, prefer);
          window.addEventListener("resize", reposition);
          window.addEventListener("scroll", reposition, true);
          trigger.setAttribute("aria-expanded", "true");
        }
        content.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.addEventListener("click", function (event) { event.stopPropagation(); isOpen(content) ? close() : open(); });
        content.addEventListener("click", function (event) { event.stopPropagation(); });
        each(content, "[data-haki-menu-item], [data-haki-model-option]", function (item) {
          item.addEventListener("click", function () {
            if (item.disabled || item.getAttribute("aria-disabled") === "true") return;
            var value = item.getAttribute("data-haki-menu-item") || item.getAttribute("data-haki-model-option");
            if (item.hasAttribute("data-haki-model-option")) {
              each(content, "[data-haki-model-option]", function (option) { option.setAttribute("aria-selected", option === item ? "true" : "false"); });
              var label = container.querySelector("[data-haki-model-value]");
              if (label) label.textContent = item.getAttribute("data-haki-label") || item.textContent.trim();
            }
            container.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: value } }));
            close();
          });
        });
        container.__hakiCloseDisclosure = close;
      });
    });
  }
  function closeAllDisclosures() { each(document, "[data-haki-menu], [data-haki-model-selector]", function (el) { if (el.__hakiCloseDisclosure) el.__hakiCloseDisclosure(); }); }
  function initMenu(root) { initDisclosure(root, "[data-haki-menu]", "menu"); }
  function initModelSelector(root) { initDisclosure(root, "[data-haki-model-selector]", "modelSelector"); }

  // PromptInput: autosize, Enter-to-send, and a framework-neutral event so
  // the host application owns network work.
  function initPromptInput(root) {
    each(root, "[data-haki-prompt-input]", function (container) {
      once(container, "promptInput", function () {
        var input = container.querySelector("textarea");
        var send = container.querySelector("[data-haki-prompt-send]");
        if (!input) return;
        function resize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 192) + "px"; }
        function submit() { var value = input.value.trim(); if (!value || input.disabled) return; container.dispatchEvent(new CustomEvent("hakiui:submit", { detail: { value: value } })); }
        input.addEventListener("input", resize);
        input.addEventListener("keydown", function (event) { if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); submit(); } });
        if (send) send.addEventListener("click", submit);
        resize();
      });
    });
  }

  function initTogglePanels(root, selector, key) {
    each(root, selector, function (container) {
      once(container, key, function () {
        var toggle = container.querySelector("[data-haki-toggle]");
        var panel = container.querySelector("[data-haki-panel]");
        if (!toggle || !panel) return;
        function set(open) { toggle.setAttribute("aria-expanded", open ? "true" : "false"); panel.hidden = !open; }
        set(toggle.getAttribute("aria-expanded") !== "false");
        toggle.addEventListener("click", function () { set(toggle.getAttribute("aria-expanded") !== "true"); });
      });
    });
  }
  function initThinking(root) { initTogglePanels(root, "[data-haki-thinking]", "thinking"); }
  function initAgentThinking(root) {
    each(root, "[data-haki-agent-thinking]", function (el) {
      once(el, "agentThinking", function () {
        var time = el.querySelector(".haki-agent-thinking__time");
        if (!time) return;
        var start = 0, timer;
        function sync() {
          clearInterval(timer);
          if (el.getAttribute("data-active") !== "true") return;
          start = performance.now();
          time.textContent = "0.0s";
          timer = setInterval(function () {
            if (!el.isConnected) { clearInterval(timer); return; }
            time.textContent = ((performance.now() - start) / 1000).toFixed(1) + "s";
          }, 100);
        }
        new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ["data-active"] });
        sync();
      });
    });
  }
  function initToolCalls(root) { initTogglePanels(root, "[data-haki-tool-calls]", "toolCalls"); }

  function initSidebar(root) {
    each(root, "[data-haki-sidebar]", function (sidebar) {
      once(sidebar, "sidebar", function () {
        var toggle = sidebar.querySelector("[data-haki-sidebar-toggle]");
        if (!toggle) return;
        function sync() { var collapsed = sidebar.classList.contains("haki-sidebar--collapsed"); toggle.setAttribute("aria-expanded", collapsed ? "false" : "true"); toggle.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar"); }
        sync();
        toggle.addEventListener("click", function () { sidebar.classList.toggle("haki-sidebar--collapsed"); sync(); sidebar.dispatchEvent(new CustomEvent("hakiui:collapsechange", { detail: { collapsed: sidebar.classList.contains("haki-sidebar--collapsed") } })); });
      });
    });
  }

  function initOtp(root) {
    each(root, "[data-haki-otp]", function (container) {
      once(container, "otp", function () {
        var inputs = container.querySelectorAll(".haki-otp__input");
        function value() { return Array.prototype.map.call(inputs, function (input) { return input.value; }).join(""); }
        function complete() { if (value().length === inputs.length) container.dispatchEvent(new CustomEvent("hakiui:complete", { detail: { value: value() } })); }
        function mark() { Array.prototype.forEach.call(inputs, function (input) { input.setAttribute("data-filled", input.value ? "true" : "false"); }); }
        mark();
        container.addEventListener("input", mark);
        container.addEventListener("paste", function () { setTimeout(mark, 0); });
        Array.prototype.forEach.call(inputs, function (input, index) {
          input.addEventListener("input", function () { input.value = input.value.replace(/\D/g, "").slice(-1); if (input.value && inputs[index + 1]) inputs[index + 1].focus(); complete(); });
          input.addEventListener("keydown", function (event) { if (event.key === "Backspace" && !input.value && inputs[index - 1]) inputs[index - 1].focus(); if (event.key === "ArrowLeft" && inputs[index - 1]) inputs[index - 1].focus(); if (event.key === "ArrowRight" && inputs[index + 1]) inputs[index + 1].focus(); });
          input.addEventListener("paste", function (event) { var text = (event.clipboardData || window.clipboardData).getData("text").replace(/\D/g, ""); if (!text) return; event.preventDefault(); Array.prototype.forEach.call(text.slice(0, inputs.length - index), function (character, offset) { inputs[index + offset].value = character; }); (inputs[Math.min(inputs.length - 1, index + text.length)] || input).focus(); complete(); });
        });
      });
    });
  }

  function initPromptSuggestions(root) {
    each(root, "[data-haki-prompt-suggestions]", function (container) {
      once(container, "promptSuggestions", function () {
        each(container, "[data-haki-prompt]", function (item) { item.addEventListener("click", function () { container.dispatchEvent(new CustomEvent("hakiui:pick", { detail: { prompt: item.getAttribute("data-haki-prompt") } })); }); });
      });
    });
  }

  // ----------------------------------------------------------------- toast
  //
  // HakiUI.toast("Saved", { variant: "success" })
  var toastHost = null;

  function ensureToastHost() {
    if (toastHost && document.body.contains(toastHost)) return toastHost;
    toastHost = document.createElement("div");
    toastHost.className = "haki-toast-host";
    toastHost.setAttribute("role", "status");
    toastHost.setAttribute("aria-live", "polite");
    toastHost.style.cssText =
      "position:fixed;bottom:1rem;right:1rem;z-index:9999;display:flex;flex-direction:column;gap:.5rem;";
    document.body.appendChild(toastHost);
    return toastHost;
  }

  function toast(message, options) {
    options = options || {};
    var host = ensureToastHost();
    var el = document.createElement("div");
    el.className =
      "haki-alert haki-toast" + (options.variant ? " haki-alert--" + options.variant : "");
    el.style.cssText = "min-width:16rem;box-shadow:0 10px 15px -3px rgb(0 0 0 / .1);";
    el.innerHTML =
      '<div class="haki-alert__body">' +
      (options.title ? '<div class="haki-alert__title"></div>' : "") +
      '<div class="haki-alert__desc"></div></div>';
    if (options.title) el.querySelector(".haki-alert__title").textContent = options.title;
    el.querySelector(".haki-alert__desc").textContent = message;
    host.appendChild(el);

    var duration = options.duration == null ? 3200 : options.duration;
    if (duration > 0) {
      setTimeout(function () {
        conceal(el, function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        });
      }, duration);
    }
    return el;
  }

  // ---------------------------------------------------------------- avatar
  // Pure CSS (.haki-avatar). If an <img class="haki-avatar__img"> fails to load
  // it is removed so the initials underneath show.
  function initAvatar(root) {
    each(root, ".haki-avatar__img", function (img) {
      once(img, "avatar", function () {
        img.addEventListener("error", function () {
          if (img.parentNode) img.parentNode.removeChild(img);
        });
      });
    });
  }

  // ---------------------------------------------------------------- slider
  //
  // <div class="haki-slider" data-haki-slider>
  //   <div class="haki-slider__head"><span>Volume</span>
  //     <span class="haki-slider__value" data-haki-slider-value></span></div>
  //   <input class="haki-slider__input" type="range" min="0" max="100" value="40" />
  // </div>
  function initSlider(root) {
    each(root, "[data-haki-slider]", function (container) {
      once(container, "slider", function () {
        var input = container.querySelector("input[type=range]");
        var out = container.querySelector("[data-haki-slider-value]");
        if (!input) return;
        function sync() {
          var min = parseFloat(input.min || "0");
          var max = parseFloat(input.max || "100");
          var pct = max > min ? ((parseFloat(input.value) - min) / (max - min)) * 100 : 0;
          input.style.setProperty("--haki-slider-pct", pct + "%");
          if (out) out.textContent = input.value;
        }
        input.addEventListener("input", sync);
        sync();
      });
    });
  }

  // ---------------------------------------------------------------- drawer
  //
  // <button data-haki-drawer-open="menu">Open</button>
  // <div class="haki-drawer haki-drawer--right" id="menu" hidden>
  //   <div class="haki-drawer__backdrop" data-haki-drawer-close></div>
  //   <aside class="haki-drawer__panel" role="dialog" aria-modal="true">…</aside>
  // </div>
  function openDrawer(drawer) {
    if (typeof drawer === "string") drawer = document.getElementById(drawer);
    if (drawer) reveal(drawer);
  }
  function closeDrawer(drawer) {
    if (typeof drawer === "string") drawer = document.getElementById(drawer);
    if (drawer) conceal(drawer);
  }
  function initDrawer(root) {
    each(root, "[data-haki-drawer-open]", function (trigger) {
      once(trigger, "drawer-open", function () {
        trigger.addEventListener("click", function () {
          openDrawer(trigger.getAttribute("data-haki-drawer-open"));
        });
      });
    });
    each(root, ".haki-drawer", function (drawer) {
      once(drawer, "drawer", function () {
        drawer.addEventListener("click", function (event) {
          if (event.target.closest("[data-haki-drawer-close]")) closeDrawer(drawer);
        });
      });
    });
  }

  // -------------------------------------------------------------- calendar
  //
  // <div class="haki-calendar" data-haki-calendar data-value="2026-11-10"
  //      data-min="2026-11-01" data-max="2026-12-31"></div>
  // Fires `hakiui:select` with detail { date, value } (value is YYYY-MM-DD).
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DOW = ["Su","Mo","Tu","We","Th","Fr","Sa"];

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseISO(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function sameDay(a, b) { return !!a && !!b && toISO(a) === toISO(b); }

  function buildCalendar(host, opts) {
    var selected = opts.value || null;
    var view = new Date((selected || new Date()).getFullYear(), (selected || new Date()).getMonth(), 1);
    var today = new Date();
    var dir = 0;

    function render() {
      var first = new Date(view.getFullYear(), view.getMonth(), 1);
      var days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      var html =
        '<div class="haki-calendar__header">' +
        '<button type="button" class="haki-calendar__nav" data-nav="-1" aria-label="Previous month">‹</button>' +
        "<span>" + MONTHS[view.getMonth()] + " " + view.getFullYear() + "</span>" +
        '<button type="button" class="haki-calendar__nav" data-nav="1" aria-label="Next month">›</button></div>' +
        (dir ? '<div class="haki-calendar__grid ' + (dir > 0 ? "haki-page-next" : "haki-page-prev") + '">' : '<div class="haki-calendar__grid">');
      DOW.forEach(function (d) { html += '<span class="haki-calendar__dow">' + d + "</span>"; });
      for (var i = 0; i < first.getDay(); i++) html += "<span></span>";
      for (var day = 1; day <= days; day++) {
        var date = new Date(view.getFullYear(), view.getMonth(), day);
        var off = (opts.min && date < opts.min) || (opts.max && date > opts.max);
        html +=
          '<button type="button" class="haki-calendar__day' +
          (sameDay(date, today) ? " haki-calendar__day--today" : "") +
          '" data-date="' + toISO(date) + '" aria-selected="' + (sameDay(date, selected) ? "true" : "false") + '"' +
          (off ? " disabled" : "") + ">" + day + "</button>";
      }
      host.innerHTML = html + "</div>";
    }

    host.addEventListener("click", function (event) {
      var nav = event.target.closest("[data-nav]");
      if (nav) {
        dir = +nav.getAttribute("data-nav");
        view = new Date(view.getFullYear(), view.getMonth() + dir, 1);
        render();
        dir = 0;
        return;
      }
      var btn = event.target.closest("[data-date]");
      if (!btn || btn.disabled) return;
      selected = parseISO(btn.getAttribute("data-date"));
      render();
      host.dispatchEvent(new CustomEvent("hakiui:select", { bubbles: true, detail: { date: selected, value: toISO(selected) } }));
    });
    render();
    return {
      setValue: function (d) {
        selected = d;
        if (d) view = new Date(d.getFullYear(), d.getMonth(), 1);
        render();
      },
    };
  }

  function initCalendar(root) {
    each(root, "[data-haki-calendar]", function (host) {
      once(host, "calendar", function () {
        buildCalendar(host, {
          value: parseISO(host.getAttribute("data-value")),
          min: parseISO(host.getAttribute("data-min")),
          max: parseISO(host.getAttribute("data-max")),
        });
      });
    });
  }

  // ----------------------------------------------------------- date-picker
  //
  // <div class="haki-datepicker" data-haki-datepicker data-value="2026-11-10"
  //      data-clearable data-min="…" data-max="…">
  //   <input class="haki-input" readonly placeholder="Pick a date" />
  // </div>
  // Fires `hakiui:change` with detail { date, value } (null when cleared).
  function initDatePicker(root) {
    each(root, "[data-haki-datepicker]", function (container) {
      once(container, "datepicker", function () {
        var input = container.querySelector("input");
        if (!input) return;
        input.readOnly = true;
        var min = parseISO(container.getAttribute("data-min"));
        var max = parseISO(container.getAttribute("data-max"));
        var current = parseISO(container.getAttribute("data-value"));
        var pop = document.createElement("div");
        pop.className = "haki-datepicker__popover";
        pop.hidden = true;
        var calHost = document.createElement("div");
        calHost.className = "haki-calendar";
        pop.appendChild(calHost);
        container.appendChild(pop);
        var cal = buildCalendar(calHost, { value: current, min: min, max: max });

        function show() { input.value = current ? current.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : ""; }
        function close() { conceal(pop); input.setAttribute("aria-expanded", "false"); }
        function set(d) {
          current = d;
          show();
          cal.setValue(d);
          container.dispatchEvent(new CustomEvent("hakiui:change", { detail: { date: d, value: d ? toISO(d) : null } }));
        }
        input.setAttribute("aria-haspopup", "dialog");
        input.setAttribute("aria-expanded", "false");
        input.addEventListener("click", function (e) {
          e.stopPropagation();
          if (isOpen(pop)) close();
          else { reveal(pop); input.setAttribute("aria-expanded", "true"); }
        });
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { e.preventDefault(); input.click(); }
        });
        calHost.addEventListener("hakiui:select", function (e) { e.stopPropagation(); set(e.detail.date); close(); });
        pop.addEventListener("click", function (e) { e.stopPropagation(); });
        document.addEventListener("click", close);
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

        if (container.hasAttribute("data-clearable")) {
          var clear = document.createElement("button");
          clear.type = "button";
          clear.className = "haki-datepicker__clear";
          clear.setAttribute("aria-label", "Clear date");
          clear.textContent = "×";
          clear.addEventListener("click", function () { set(null); });
          container.insertBefore(clear, pop);
        }
        show();
      });
    });
  }

  // ---------------------------------------------------------- autocomplete
  //
  // <div class="haki-autocomplete" data-haki-autocomplete
  //      data-options='[{"label":"Jakarta","value":"jkt","description":"ID"}]'>
  //   <input class="haki-input" placeholder="Search…" />
  // </div>
  // Fires `hakiui:input` ({ text }) while typing and `hakiui:change` ({ value, label }).
  var autocompleteCount = 0;
  function initAutocomplete(root) {
    each(root, "[data-haki-autocomplete]", function (container) {
      once(container, "autocomplete", function () {
        var input = container.querySelector("input");
        if (!input) return;
        var options = [];
        try { options = JSON.parse(container.getAttribute("data-options") || "[]"); } catch (e) {}
        var empty = container.getAttribute("data-empty") || "No results";
        var list = document.createElement("ul");
        list.className = "haki-autocomplete__list";
        list.setAttribute("role", "listbox");
        list.id = "haki-autocomplete-" + (++autocompleteCount);
        list.setAttribute("aria-label", input.getAttribute("aria-label") || input.placeholder || "Options");
        list.hidden = true;
        container.appendChild(list);
        input.setAttribute("role", "combobox");
        input.setAttribute("aria-controls", list.id);
        input.setAttribute("aria-autocomplete", "list");
        input.setAttribute("aria-expanded", "false");
        var active = -1;
        var shown = [];
        var chosen = null;

        function esc(t) { var d = document.createElement("div"); d.textContent = t == null ? "" : t; return d.innerHTML; }
        function render() {
          var q = input.value.trim().toLowerCase();
          shown = options.filter(function (o) { return !q || o.label.toLowerCase().indexOf(q) !== -1; });
          list.innerHTML = shown.length
            ? shown.map(function (o, i) {
                return '<li class="haki-autocomplete__option' + (i === active ? " haki-autocomplete__option--active" : "") +
                  '" role="option" id="' + list.id + "-" + i + '" data-i="' + i + '" aria-selected="' + (o.value === chosen ? "true" : "false") + '">' +
                  '<span class="haki-autocomplete__label">' + esc(o.label) + "</span>" +
                  (o.description ? '<span class="haki-autocomplete__desc">' + esc(o.description) + "</span>" : "") + "</li>";
              }).join("")
            : '<li class="haki-autocomplete__empty">' + esc(empty) + "</li>";
          if (active >= 0 && shown[active]) input.setAttribute("aria-activedescendant", list.id + "-" + active);
          else input.removeAttribute("aria-activedescendant");
        }
        function open() { render(); reveal(list); input.setAttribute("aria-expanded", "true"); }
        function close() { conceal(list); active = -1; input.removeAttribute("aria-activedescendant"); input.setAttribute("aria-expanded", "false"); }
        function choose(o) {
          chosen = o.value;
          input.value = o.label;
          close();
          container.dispatchEvent(new CustomEvent("hakiui:change", { detail: { value: o.value, label: o.label } }));
        }
        input.addEventListener("input", function () {
          active = -1;
          open();
          container.dispatchEvent(new CustomEvent("hakiui:input", { detail: { text: input.value } }));
        });
        input.addEventListener("focus", open);
        input.addEventListener("keydown", function (e) {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!isOpen(list)) open();
            if (!shown.length) return;
            active = active < 0 && e.key === "ArrowUp" ? shown.length - 1 : (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
            render();
            if (list.children[active].scrollIntoView) list.children[active].scrollIntoView({ block: "nearest" });
          } else if (e.key === "Enter" && active >= 0 && shown[active]) {
            e.preventDefault();
            choose(shown[active]);
          } else if (e.key === "Escape") {
            close();
          }
        });
        list.addEventListener("mousedown", function (e) {
          var li = e.target.closest("[data-i]");
          if (!li) return;
          e.preventDefault();
          choose(shown[+li.getAttribute("data-i")]);
        });
        document.addEventListener("click", function (e) { if (!container.contains(e.target)) close(); });
      });
    });
  }

  // ---------------------------------------------------------------- charts
  //
  // <div class="haki-chart" data-haki-bar-chart
  //      data-chart='{"data":[{"m":"Jan","a":4}],"xKey":"m","series":[{"key":"a","label":"A"}]}'></div>
  // Same props as the React BarChart / LineChart. Colours are --chart-1…8.
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(name, attrs) {
    var el = document.createElementNS(SVGNS, name);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function niceMax(v) {
    if (v <= 0) return 1;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10));
    var n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
  }
  function renderChart(host, type) {
    var cfg;
    try { cfg = JSON.parse(host.getAttribute("data-chart") || "{}"); } catch (e) { return; }
    if (!cfg || typeof cfg !== "object") return;
    var data = cfg.data || [], series = cfg.series || [], xKey = cfg.xKey;
    if (type === "bar" && cfg.variant === "layered" && typeof hakiStandalone !== "undefined") {
      if (!Array.isArray(data) || !Array.isArray(series)) return;
      cfg.data = data.filter(function (row) { return row && typeof row === "object"; });
      cfg.series = series.filter(function (item) { return item && typeof item.key === "string"; });
      cfg.valueFormatter = undefined;
      cfg["aria-label"] = cfg["aria-label"] || host.getAttribute("aria-label");
      hakiStandalone.renderLayeredBarChart(host, cfg);
      return;
    }
    if (!data.length || !series.length) return;
    var W = 600, H = cfg.height || 240, L = 36, B = 22, T = 8, R = 8;
    var iw = W - L - R, ih = H - T - B;
    var stacked = type === "bar" && !!cfg.stacked;
    var max = 0;
    data.forEach(function (row) {
      var sum = 0;
      series.forEach(function (s) { var v = +row[s.key] || 0; sum += v; if (!stacked && v > max) max = v; });
      if (stacked && sum > max) max = sum;
    });
    max = niceMax(max);
    var fmt = cfg.valueFormatter || function (v) { return String(v); };
    var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": cfg["aria-label"] || (type === "bar" ? "Bar chart" : "Line chart") });
    function y(v) { return T + ih - (v / max) * ih; }
    for (var g = 0; g <= 4; g++) {
      var gv = (max / 4) * g;
      svg.appendChild(svgEl("line", { class: "haki-chart__grid", x1: L, x2: W - R, y1: y(gv), y2: y(gv) }));
      var lab = svgEl("text", { class: "haki-chart__axis", x: L - 6, y: y(gv) + 3, "text-anchor": "end" });
      lab.textContent = fmt(Math.round(gv * 100) / 100);
      svg.appendChild(lab);
    }
    var step = iw / data.length;
    data.forEach(function (row, i) {
      var t = svgEl("text", { class: "haki-chart__axis", x: L + step * i + step / 2, y: H - 6, "text-anchor": "middle" });
      t.textContent = row[xKey];
      svg.appendChild(t);
    });
    function color(i, s) { return s.color || "var(--chart-" + ((i % 8) + 1) + ")"; }
    if (type === "bar") {
      var groupW = step * 0.7;
      var barW = stacked ? groupW : groupW / series.length;
      data.forEach(function (row, i) {
        var x0 = L + step * i + (step - groupW) / 2, acc = 0;
        series.forEach(function (s, si) {
          var v = +row[s.key] || 0;
          var h = (v / max) * ih;
          var x = stacked ? x0 : x0 + barW * si;
          var top = stacked ? y(acc + v) : y(v);
          var rect = svgEl("rect", { class: "haki-chart__bar haki-grow-y", style: "--i:" + i, x: x, y: top, width: Math.max(barW - 2, 1), height: h, rx: 2, fill: color(si, s) });
          var title = svgEl("title", {});
          title.textContent = (s.label || s.key) + ": " + fmt(v);
          rect.appendChild(title);
          svg.appendChild(rect);
          acc += v;
        });
      });
    } else {
      series.forEach(function (s, si) {
        var pts = data.map(function (row, i) { return [L + step * i + step / 2, y(+row[s.key] || 0)]; });
        var d = pts.map(function (p, i) {
          if (i === 0) return "M" + p[0] + " " + p[1];
          if (cfg.curve === "linear") return "L" + p[0] + " " + p[1];
          var q = pts[i - 1], cx = (q[0] + p[0]) / 2;
          return "C" + cx + " " + q[1] + " " + cx + " " + p[1] + " " + p[0] + " " + p[1];
        }).join(" ");
        if (cfg.area) {
          svg.appendChild(svgEl("path", { d: d + " L" + pts[pts.length - 1][0] + " " + (T + ih) + " L" + pts[0][0] + " " + (T + ih) + " Z", fill: color(si, s), opacity: 0.15, class: "haki-fade" }));
        }
        svg.appendChild(svgEl("path", { class: "haki-chart__line haki-stroke-in", pathLength: 1, d: d, stroke: color(si, s) }));
        if (cfg.showDots !== false) {
          pts.forEach(function (p, i) {
            var dot = svgEl("circle", { class: "haki-chart__dot haki-fade", cx: p[0], cy: p[1], r: 3.5, fill: color(si, s) });
            var title = svgEl("title", {});
            title.textContent = (s.label || s.key) + " · " + data[i][xKey] + ": " + fmt(+data[i][s.key] || 0);
            dot.appendChild(title);
            svg.appendChild(dot);
          });
        }
      });
    }
    host.innerHTML = "";
    host.appendChild(svg);
    if (series.length > 1) {
      var legend = document.createElement("div");
      legend.className = "haki-chart__legend";
      series.forEach(function (s, si) {
        var item = document.createElement("span");
        item.className = "haki-chart__legend-item";
        item.innerHTML = '<span class="haki-chart__swatch" style="background:' + color(si, s) + '"></span>';
        item.appendChild(document.createTextNode(s.label || s.key));
        legend.appendChild(item);
      });
      host.appendChild(legend);
    }
  }
  function initCharts(root) {
    each(root, "[data-haki-gauge]", function (el) {
      if (typeof hakiStandalone === "undefined") return;
      once(el, "gauge", function () {
        var config;
        try { config = JSON.parse(el.getAttribute("data-gauge") || "{}"); } catch (error) { return; }
        if (!config || typeof config !== "object") return;
        config.valueFormatter = undefined;
        config["aria-label"] = config["aria-label"] || el.getAttribute("aria-label");
        hakiStandalone.renderGauge(el, config);
      });
    });
    each(root, "[data-haki-bar-chart]", function (el) { once(el, "chart", function () { renderChart(el, "bar"); }); });
    each(root, "[data-haki-line-chart]", function (el) { once(el, "chart", function () { renderChart(el, "line"); }); });
    each(root, "[data-haki-pie-chart], [data-haki-donut-chart]", function (el) {
      if (typeof hakiStandalone === "undefined") return;
      once(el, "radialChart", function () {
        var config;
        try { config = JSON.parse(el.getAttribute("data-chart") || "{}"); } catch (error) { return; }
        if (!config || typeof config !== "object") return;
        var variant = el.hasAttribute("data-haki-donut-chart") ? "donut" : "pie";
        el.classList.add("haki-radial-chart");
        hakiStandalone.renderRadialChart(el, {
          variant: variant,
          data: Array.isArray(config.data) ? config.data : [],
          height: config.height,
          showPercentages: Boolean(config.showPercentages),
          totalLabel: typeof config.totalLabel === "string" ? config.totalLabel : undefined,
          "aria-label": config["aria-label"] || el.getAttribute("aria-label")
        });
      });
    });
    each(root, "[data-haki-combo-chart]", function (el) {
      if (typeof hakiStandalone === "undefined") return;
      once(el, "comboChart", function () {
        var config;
        try { config = JSON.parse(el.getAttribute("data-chart") || "{}"); } catch (error) { return; }
        if (!config || !config.bar || !config.line) return;
        if (typeof config.bar.key !== "string" || typeof config.line.key !== "string") return;
        if (!Array.isArray(config.data)) config.data = [];
        config.ranges = Array.isArray(config.ranges) ? config.ranges.filter(function (range) {
          return range && typeof range.id === "string" && Array.isArray(range.data);
        }) : [];
        config["aria-label"] = config["aria-label"] || el.getAttribute("aria-label");
        el.classList.add("haki-combo-chart");
        hakiStandalone.mountComboChart(el).update(config);
      });
    });
  }

  function closeAllPopovers(except) {
    each(document, "[data-haki-popover-panel]", function (panel) {
      if (panel !== except) conceal(panel);
    });
  }
  function initPopover(root) {
    each(root, "[data-haki-popover]", function (container) {
      once(container, "popover", function () {
        var trigger = container.querySelector("[data-haki-popover-trigger]");
        var panel = container.querySelector("[data-haki-popover-panel]");
        if (!trigger || !panel) return;
        trigger.addEventListener("click", function (event) {
          event.stopPropagation();
          if (isOpen(panel)) conceal(panel);
          else { closeAllPopovers(panel); reveal(panel); }
        });
        panel.addEventListener("click", function (event) { event.stopPropagation(); });
      });
    });
  }
  function initTagGroup(root) {
    each(root, "[data-haki-tag-group]", function (group) {
      once(group, "tag-group", function () {
        var multiple = group.getAttribute("data-selection") !== "single";
        each(group, "[data-haki-tag]", function (tag) {
          tag.addEventListener("click", function () {
            var pressed = tag.getAttribute("aria-pressed") === "true";
            if (!multiple) {
              each(group, "[data-haki-tag]", function (other) {
                other.setAttribute("aria-pressed", other === tag && !pressed ? "true" : "false");
              });
              return;
            }
            tag.setAttribute("aria-pressed", pressed ? "false" : "true");
          });
        });
      });
    });
  }
  function initSearchField(root) {
    each(root, "[data-haki-search]", function (field) {
      once(field, "search", function () {
        var input = field.querySelector("input");
        var clear = field.querySelector("[data-haki-search-clear]");
        if (!input || !clear) return;
        function sync() { clear.hidden = !input.value; }
        input.addEventListener("input", sync);
        clear.addEventListener("click", function () {
          input.value = "";
          input.dispatchEvent(new Event("input", { bubbles: true }));
          sync();
          input.focus();
        });
        sync();
      });
    });
  }

  function initMoneyInputs(root) {
    if (typeof hakiStandalone === "undefined") return;
    each(root, "input[data-haki-input-money]", function (input) {
      once(input, "moneyInput", function () {
        input.value = hakiStandalone.formatMoneyInput(input.value);
        input.defaultValue = hakiStandalone.formatMoneyInput(input.defaultValue);
        if (!input.hasAttribute("inputmode")) input.inputMode = "decimal";
        if (!input.hasAttribute("pattern")) input.pattern = hakiStandalone.moneyInputPattern;
        input.addEventListener("input", function (event) {
          hakiStandalone.formatMoneyEdit(input, event);
        });
      });
    });
  }

  // ---------------------------------------------------------------- global
  function initGlobalListeners() {
    once(document, "globals", function () {
      document.addEventListener("click", function () {
        closeAllDropdowns();
        closeAllDisclosures();
        closeAllPopovers();
      });
      document.addEventListener("keydown", function (event) {
        if (event.key !== "Escape") return;
        closeAllDropdowns();
        closeAllDisclosures();
        closeAllPopovers();
        each(document, ".haki-modal", function (modal) {
          if (isOpen(modal)) closeModal(modal);
        });
        each(document, ".haki-drawer", function (drawer) {
          if (isOpen(drawer)) closeDrawer(drawer);
        });
      });
    });
  }

  function init(root) {
    root = root || document;
    initTabs(root);
    initAccordion(root);
    initModal(root);
    initDropdown(root);
    initPopover(root);
    initTagGroup(root);
    initSearchField(root);
    initPasswordToggle(root);
    initMoneyInputs(root);
    initStepper(root);
    initWorkflowStepper(root);
    initMenu(root);
    initModelSelector(root);
    initPromptInput(root);
    initThinking(root);
    initAgentThinking(root);
    initToolCalls(root);
    initSidebar(root);
    initOtp(root);
    initPromptSuggestions(root);
    initAvatar(root);
    initSlider(root);
    initDrawer(root);
    initCalendar(root);
    initDatePicker(root);
    initAutocomplete(root);
    initCharts(root);
    if (typeof hakiStandalone !== "undefined") {
      each(root, "[data-haki-tree]", function (el) {
        once(el, "tree", function () { hakiStandalone.mountHtmlTree(el); });
      });
      each(root, "[data-haki-document-editor]", function (el) {
        once(el, "document-editor", function () { hakiStandalone.mountHtmlDocumentEditor(el); });
      });
    }
    initGlobalListeners();
    return root;
  }

  var HakiUI = {
    init: init,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      init(document);
    });
  } else {
    init(document);
  }

  global.HakiUI = HakiUI;
  if (typeof module === "object" && module.exports) module.exports = HakiUI;
})(typeof globalThis !== "undefined" ? globalThis : window);
