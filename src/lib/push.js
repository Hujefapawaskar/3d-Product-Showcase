/**
 * Tells one push of the page from the next, for places where each should count
 * for one step. A mouse sends a handful of equal notches for one turn of the
 * finger. A trackpad sends a stream that swells, and runs out for up to a second
 * after the fingers have left it. A finger on the glass goes as far as it likes.
 */
const PAUSE = 180; //  ms of quiet end a push
const NOTCH = 25; //   px: nothing but a mouse starts with so much at once
const ENOUGH = 8; //   px: less is a finger resting on the trackpad
const SWIPE = 22; //   px of a finger before it means it

/**
 * Reads the wheel: 1 or -1 for a new push down or up, 0 for more of the last one.
 * `answered` is how far that one has been answered, from 0 to 1. A mouse wheel that
 * is still being turned near the end of it counts again, and so does a trackpad's
 * stream that swells anew.
 */
export function createPushes() {
  let last = -Infinity, way = 0, far = 0, notch = 0, spent = false, stream = [];
  return (delta, now, answered) => {
    const size = Math.abs(delta), more = now - last < PAUSE && Math.sign(delta) === way;
    last = now;
    way = Math.sign(delta);
    stream = [...stream.filter(([at]) => now - at < 270), [now, size]];
    const pace = (from, to) => stream.reduce((sum, [at, one]) => (now - at >= from && now - at < to ? sum + one : sum), 0) / (to - from);

    if (!more) notch = size >= NOTCH ? size : 0;
    else if (notch && Math.abs(size / notch - Math.round(size / notch)) > 0.02) notch = 0; // only a mouse sends the same over and over
    const again = more && spent && (notch ? answered > 0.72 : answered > 0.4 && pace(0, 70) > pace(70, 270) * 1.8);
    if (!more || again) {
      far = 0;
      spent = false;
    }
    far += size;
    if (spent || far < ENOUGH) return 0;
    spent = true;
    return way;
  };
}

/**
 * Reads the fingers: a swipe up or to the left is a push on, down or to the right
 * one back. `takes` is asked once, as a finger starts to move, whether the swipe
 * is ours. If not, the browser scrolls. Returns whether it has dealt with the event.
 */
export function createSwipes() {
  let finger = null;
  return (event, takes, onSwipe) => {
    if (event.type === "touchend") {
      const taken = Boolean(finger?.taken);
      finger = null;
      return taken;
    }
    const [{ clientX, clientY }] = event.touches;
    if (event.type === "touchstart") {
      finger = event.touches.length > 1 ? null : { x: clientX, y: clientY, taken: null, spent: false };
      return false;
    }
    if (!finger) return false;
    const across = finger.x - clientX, down = finger.y - clientY, far = Math.hypot(across, down);
    if (!far) return false;
    const sideways = Math.abs(across) > Math.abs(down), way = Math.sign(sideways ? across : down);
    finger.taken ??= event.cancelable && takes(way, sideways);
    if (!finger.taken) return false;
    event.preventDefault();
    if (!finger.spent && far > SWIPE) {
      finger.spent = true;
      onSwipe(way);
    }
    return true;
  };
}
