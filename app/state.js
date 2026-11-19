/*
 * App state: selected website + one active functionality.
 *
 * The website defaults to the one marked `default: true` in sites/registry.js.
 * Each toolbar group remembers its own choice (e.g. List = OL), so switching
 * to another group and back never changes other selections, and changing the
 * website never changes the selected mode.
 * The selection is remembered per browser (localStorage, best effort).
 */
(function (CLC) {
  "use strict";

  const STORAGE_KEY = "clc.state.v2";

  function readStorage() {
    try {
      return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  }

  function writeStorage(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // storage unavailable (private mode etc.) – ignore
    }
  }

  function defaultState(siteIds, defaultSiteId) {
    const choices = {};

    CLC.modes.groups.forEach((group) => {
      choices[group.id] = group.modes[0].id;
    });

    const siteId = siteIds.includes(defaultSiteId) ? defaultSiteId : siteIds[0] || null;

    return { siteId, activeGroup: "page", choices };
  }

  /* Merge a stored state over the defaults, dropping anything no longer valid. */
  function restore(saved, siteIds, defaultSiteId) {
    const state = defaultState(siteIds, defaultSiteId);

    if (!saved || typeof saved !== "object") {
      return state;
    }

    if (siteIds.includes(saved.siteId)) {
      state.siteId = saved.siteId;
    }

    if (CLC.modes.getGroup(saved.activeGroup)) {
      state.activeGroup = saved.activeGroup;
    }

    Object.entries(saved.choices || {}).forEach(([groupId, modeId]) => {
      const mode = CLC.modes.get(modeId);

      if (mode && mode.group === groupId) {
        state.choices[groupId] = modeId;
      }
    });

    return state;
  }

  /*
   * getSiteIds(): ids of the registered websites (read on every change).
   * defaultSiteId: selected when nothing valid is remembered.
   */
  function createAppState(getSiteIds, defaultSiteId) {
    let state = restore(readStorage(), getSiteIds(), defaultSiteId);
    const listeners = [];

    function commit(next) {
      state = next;
      writeStorage(state);
      listeners.forEach((listener) => listener(state));
    }

    return {
      get() {
        return state;
      },
      get activeMode() {
        return state.choices[state.activeGroup];
      },
      setSite(siteId) {
        if (getSiteIds().includes(siteId) && siteId !== state.siteId) {
          commit({ ...state, siteId });
        }
      },
      selectMode(modeId) {
        const mode = CLC.modes.get(modeId);

        if (!mode) {
          return;
        }

        commit({
          ...state,
          activeGroup: mode.group,
          choices: { ...state.choices, [mode.group]: modeId },
        });
      },
      subscribe(listener) {
        listeners.push(listener);
      },
    };
  }

  CLC.createAppState = createAppState;
})((window.CLC = window.CLC || {}));
