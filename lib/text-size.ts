/** The reader's text size ("A+"): normal, large, larger, kept on the phone. */
export const TEXT_SIZE_KEY = "pewe:size";
export const TEXT_SIZES = [1, 1.12, 1.24];

/** Applies the kept size as soon as the page opens, before anything is drawn large or small. */
export const TEXT_SIZE_BOOT = `try{var z=parseFloat(localStorage.getItem("${TEXT_SIZE_KEY}")||"1");if(z>1&&z<2)document.documentElement.style.setProperty("--pewe-zoom",String(z))}catch(e){}`;
