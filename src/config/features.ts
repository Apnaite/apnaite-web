/**
 * Features that can be switched on per deployment. NEXT_PUBLIC_ values are fixed at build time,
 * so change them in .env.local or the Vercel project and rebuild.
 */

/**
 * Sign in with Google: the OAuth client ID, the same as the API's GOOGLE_CLIENT_ID. Not a secret.
 */
export const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

/** Sign-in with a phone code. Off until the API can send codes by SMS or WhatsApp. */
export const phoneSignInEnabled = process.env.NEXT_PUBLIC_SIGN_IN === "on";

/**
 * Shows the Sign in links and the /login page when there is at least one way to sign in.
 * Without one, hosts create, edit and share invitations with their private edit link.
 */
export const signInEnabled = googleClientId !== "" || phoneSignInEnabled;

/**
 * "Use my audio" in the video studio: the host's own song instead of a catalogue soundtrack.
 * Off for now. Set NEXT_PUBLIC_OWN_AUDIO=on to show the upload and accept it on export.
 */
export const ownAudioEnabled = process.env.NEXT_PUBLIC_OWN_AUDIO === "on";
