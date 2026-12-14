// ============================================================
// NERUVO — Assets logo embarqués (base64 PNG).
// Les fichiers binaires public/images/*.png ne sont pas commités
// (API GitHub = texte seul) ; les constantes sont reconstruites
// depuis les fragments SHA-vérifiés de src/data/logo-parts/
// (20 morceaux JSON ≤ 900 caractères). Si tu déposes les PNG
// originaux dans public/images/, ils prennent le dessus
// automatiquement (public/ a priorité sur les routes).
// ============================================================
import l01 from "@/data/logo-parts/logo_light-01.json";
import l02 from "@/data/logo-parts/logo_light-02.json";
import l03 from "@/data/logo-parts/logo_light-03.json";
import l04 from "@/data/logo-parts/logo_light-04.json";
import l05 from "@/data/logo-parts/logo_light-05.json";
import l06 from "@/data/logo-parts/logo_light-06.json";
import l07 from "@/data/logo-parts/logo_light-07.json";
import l08 from "@/data/logo-parts/logo_light-08.json";
import d01 from "@/data/logo-parts/logo_dark-01.json";
import d02 from "@/data/logo-parts/logo_dark-02.json";
import d03 from "@/data/logo-parts/logo_dark-03.json";
import d04 from "@/data/logo-parts/logo_dark-04.json";
import d05 from "@/data/logo-parts/logo_dark-05.json";
import d06 from "@/data/logo-parts/logo_dark-06.json";
import d07 from "@/data/logo-parts/logo_dark-07.json";
import i01 from "@/data/logo-parts/icon_mark-01.json";
import i02 from "@/data/logo-parts/icon_mark-02.json";
import i03 from "@/data/logo-parts/icon_mark-03.json";
import i04 from "@/data/logo-parts/icon_mark-04.json";
import i05 from "@/data/logo-parts/icon_mark-05.json";

interface B64Part { b64: string }

/** Logo clair (fonds blancs) — PNG quantifié 384×128. */
export const LOGO_LIGHT_PNG = [l01, l02, l03, l04, l05, l06, l07, l08].map(p => (p as B64Part).b64).join("");

/** Logo sombre (fonds navy) — PNG quantifié 384×128. */
export const LOGO_DARK_PNG = [d01, d02, d03, d04, d05, d06, d07].map(p => (p as B64Part).b64).join("");

/** Marque seule (favicon, 128×128). */
export const ICON_MARK_PNG = [i01, i02, i03, i04, i05].map(p => (p as B64Part).b64).join("");
