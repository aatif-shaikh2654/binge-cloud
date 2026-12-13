export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "bc-theme";

// Runs in <head> before first paint to apply saved theme (defaults to dark) without flash.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light")document.documentElement.classList.add("dark");}catch(e){document.documentElement.classList.add("dark");}})();`;
