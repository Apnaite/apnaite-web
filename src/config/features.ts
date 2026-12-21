/**
 * Features that can be switched on per deployment. NEXT_PUBLIC_ values are fixed at build time,
 * so change them in .env.local or the Vercel project and rebuild.
 */

/**
 * Sign-in (phone code). Off until the API can send codes by SMS or WhatsApp: hosts then create,
 * edit and share invitations with their private edit link. Set NEXT_PUBLIC_SIGN_IN=on to show
 * the Sign in links and the /login page.
 */
export const signInEnabled = process.env.NEXT_PUBLIC_SIGN_IN === "on";

/**
 * "Use my audio" in the video studio: the host's own song instead of a catalogue soundtrack.
 * Off for now. Set NEXT_PUBLIC_OWN_AUDIO=on to show the upload and accept it on export.
 */
export const ownAudioEnabled = process.env.NEXT_PUBLIC_OWN_AUDIO === "on";
