// Keyboard and mouse controls. Held keys become smooth control deflections;
// one-shot keys (gear, flaps, camera, pause) fire through a callback queue.

export function createControls(onAction) {
  const held = new Set();
  const mouse = { active: false, x: 0, y: 0 };

  const actionKeys = {
    KeyG: "gear", KeyF: "flaps", KeyC: "camera", KeyP: "pause",
    KeyR: "restart", KeyM: "mute", Enter: "confirm",
    Digit1: "mission1", Digit2: "mission2", Digit3: "mission3",
  };

  addEventListener("keydown", (event) => {
    if (event.repeat) return;
    held.add(event.code);
    if (actionKeys[event.code]) onAction(actionKeys[event.code]);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
      event.preventDefault();
    }
  });
  addEventListener("keyup", (event) => held.delete(event.code));
  addEventListener("blur", () => held.clear());

  return {
    attachMouse(canvas) {
      canvas.addEventListener("pointerdown", (event) => {
        mouse.active = true;
        mouse.x = event.offsetX / canvas.clientWidth;
        mouse.y = event.offsetY / canvas.clientHeight;
      });
      canvas.addEventListener("pointermove", (event) => {
        if (!mouse.active) return;
        mouse.x = event.offsetX / canvas.clientWidth;
        mouse.y = event.offsetY / canvas.clientHeight;
      });
      const release = () => { mouse.active = false; };
      canvas.addEventListener("pointerup", release);
      canvas.addEventListener("pointerleave", release);
    },
    read() {
      let roll = 0, pitch = 0, rudder = 0, throttleDelta = 0;
      if (held.has("ArrowLeft") || held.has("KeyA")) roll -= 1;
      if (held.has("ArrowRight") || held.has("KeyD")) roll += 1;
      if (held.has("ArrowUp")) pitch -= 1;   // push the nose down
      if (held.has("ArrowDown")) pitch += 1; // pull back to climb, like a stick
      if (held.has("KeyQ")) rudder -= 1;
      if (held.has("KeyE")) rudder += 1;
      if (held.has("KeyW") || held.has("ShiftLeft")) throttleDelta += 1;
      if (held.has("KeyS") || held.has("ControlLeft")) throttleDelta -= 1;
      if (mouse.active) {
        roll += (mouse.x - 0.5) * 2.4;
        pitch += (mouse.y - 0.5) * 2.2;
      }
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      return {
        roll: clamp(roll), pitch: clamp(pitch), rudder,
        throttleDelta, brake: held.has("KeyB") || held.has("Space"),
      };
    },
  };
}
