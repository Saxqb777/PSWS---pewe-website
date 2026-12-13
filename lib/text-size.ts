/** The reader's text size: smaller ("A-"), normal ("A"), large ("A+"), larger ("A++"), kept on the phone. */
export const TEXT_SIZE_KEY = "pewe:size";
export const TEXT_SIZES = [0.9, 1, 1.12, 1.24];
/** each step's button, in the same order */
export const TEXT_SIZE_LABELS = ["A−", "A", "A+", "A++"];
/** the step a new reader starts on: normal */
export const TEXT_SIZE_NORMAL = 1;

/** Applies the kept size as soon as the page opens, before anything is drawn large or small. */
export const TEXT_SIZE_BOOT = `try{var z=parseFloat(localStorage.getItem("${TEXT_SIZE_KEY}")||"1");if(z>=0.8&&z<2&&z!==1)document.documentElement.style.setProperty("--pewe-zoom",String(z))}catch(e){}`;
