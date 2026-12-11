export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "bc-theme";

/**
 * Runs in <head> before first paint so the saved theme applies without a flash.
 * Dark is the default to match the app's existing look.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light")document.documentElement.classList.add("dark");}catch(e){document.documentElement.classList.add("dark");}})();`;
