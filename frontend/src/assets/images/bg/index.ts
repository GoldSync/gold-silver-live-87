// Optimized background slides (1920px wide). WebP for modern browsers, progressive JPEG fallback
// for older TV browsers (Tizen / webOS) that lack WebP. Regenerate from the original PNGs if they change.
import pampWebp from './pamp.webp';
import pampJpg from './pamp.jpg';
import valcambiWebp from './valcambi.webp';
import valcambiJpg from './valcambi.jpg';
import pamp1ozWebp from './pamp-1oz.webp';
import pamp1ozJpg from './pamp-1oz.jpg';
import pampSilverWebp from './pamp-silver.webp';
import pampSilverJpg from './pamp-silver.jpg';
import valcambi2Webp from './valcambi-2.webp';
import valcambi2Jpg from './valcambi-2.jpg';
import globalCurrenciesWebp from './global-currencies.webp';
import globalCurrenciesJpg from './global-currencies.jpg';

export interface BgImage {
    webp: string;
    jpg: string;
}

export const pamp: BgImage = { webp: pampWebp, jpg: pampJpg };
export const valcambi: BgImage = { webp: valcambiWebp, jpg: valcambiJpg };
export const pamp1oz: BgImage = { webp: pamp1ozWebp, jpg: pamp1ozJpg };
export const pampSilver: BgImage = { webp: pampSilverWebp, jpg: pampSilverJpg };
export const valcambi2: BgImage = { webp: valcambi2Webp, jpg: valcambi2Jpg };
export const globalCurrencies: BgImage = { webp: globalCurrenciesWebp, jpg: globalCurrenciesJpg };
