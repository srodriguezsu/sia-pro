/**
 * Service worker: only registers the page opened when the extension is uninstalled,
 * a short form that asks why the student left.
 */
const UNINSTALL_FORM_URL = "https://forms.gle/z5UJv7vukfArFNyA9";

chrome.runtime.onInstalled.addListener(() => {
    chrome.runtime.setUninstallURL(UNINSTALL_FORM_URL);
});
chrome.runtime.setUninstallURL(UNINSTALL_FORM_URL);
