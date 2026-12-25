// Force AutoProxxy to reconnect. Run with: osascript -l JavaScript force-reconnect.js
//
// AutoProxxy's tray popup isn't exposed to accessibility, doesn't open from
// an AX "click", and its ⌘K shortcut doesn't fire when sent synthetically. So
// we post real mouse clicks: one on the tray icon to open the popup, then one
// on the (icon-only) reconnect button at a fixed offset inside the popup.
ObjC.import('CoreGraphics');

// Position of the reconnect button relative to the popup's top-left corner.
const BUTTON_OFFSET = { x: 130, y: 70 };

const se = Application('System Events');
const frontmost = se.processes.whose({ frontmost: true })[0];
const originalMouse = $.CGEventGetLocation($.CGEventCreate(null));

function click(x, y) {
  const pt = $.CGPointMake(x, y);
  const post = (type) =>
    $.CGEventPost($.kCGHIDEventTap, $.CGEventCreateMouseEvent(null, type, pt, $.kCGMouseButtonLeft));
  post($.kCGEventMouseMoved);
  delay(0.1);
  post($.kCGEventLeftMouseDown);
  delay(0.05);
  post($.kCGEventLeftMouseUp);
}

function findPopup() {
  const windows = ObjC.deepUnwrap(
    ObjC.castRefToObject($.CGWindowListCopyWindowInfo($.kCGWindowListOptionOnScreenOnly, 0))
  );
  const win = windows.find((w) => w.kCGWindowOwnerName === 'AutoProxxy' && w.kCGWindowLayer > 0);
  return win && win.kCGWindowBounds;
}

const item = se.processes.byName('AutoProxxy').menuBars[1].menuBarItems[0];
const [ix, iy] = item.position();
const [iw, ih] = item.size();
const iconX = ix + iw / 2;
const iconY = iy + ih / 2;

click(iconX, iconY);

let popup;
for (let i = 0; i < 20 && !(popup = findPopup()); i++) delay(0.05);
if (!popup) {
  $.CGWarpMouseCursorPosition(originalMouse);
  throw new Error('AutoProxxy popup did not open');
}

click(popup.X + BUTTON_OFFSET.x, popup.Y + BUTTON_OFFSET.y);
delay(0.3);
click(iconX, iconY); // toggle the popup closed

$.CGWarpMouseCursorPosition(originalMouse);
frontmost.frontmost = true;

undefined; // suppress osascript printing the last value
