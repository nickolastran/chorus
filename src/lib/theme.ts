export const THEME_KEY = "chorus-theme";

/** Runs before the first paint, so a chosen theme never flashes the other. */
export const applyTheme = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
