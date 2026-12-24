// The original camera spring handles both transitions. A custom target clears
// cameraPreset, so normal section navigation also exits the close-up.
export function frameDesk(state) {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const fov = 46;
  const vertical = Math.min(86, 360 / Math.PI * Math.atan(
    Math.tan(fov * Math.PI / 360) / Math.sqrt(Math.min(1, aspect))));
  const distance = Math.max(6.4, 3.24 / (aspect * Math.tan(vertical * Math.PI / 360)));
  const point = (y, z) => {
    const axis = -16.4 + z * 3.23 * Math.SQRT1_2;
    return [axis, y * 3.23, axis];
  };
  state.setCameraTarget(point(1.49 + distance * .453, .45 + distance * .892), point(1.49, .45), fov);
}

// Render with the walkthrough's React DOM tree, outside the WebGL canvas.
export function createDeskControls(React, navigation, focusDesk) {
  const { createElement: h, useEffect } = React;
  const { useStore } = navigation;
  const paths = {
    expand: "M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5",
    back: "M20 12H4m7-7-7 7 7 7",
    reset: "M4 11a8 8 0 1 1 1.5 6M4 5v6h6",
  };
  function button(icon, label, onClick, showLabel = false) {
    return h("button", { type: "button", onClick, "aria-label": label, title: label },
      h("svg", { width: 19, height: 19, viewBox: "0 0 24 24", fill: "none",
        stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
        "aria-hidden": true }, h("path", { d: paths[icon] })), showLabel && label);
  }
  function center() {
    useStore.setState({ deskYaw: 0 });
  }
  function leave() {
    center();
    navigation.exitSection();
  }
  return function DeskControls() {
    const active = useStore(state => state.insideRoom && !state.activeSection &&
      !state.activeStory && !state.menuOpen);
    const focused = useStore(state => state.cameraPreset === null);
    useEffect(() => {
      if (!focused) return;
      const resize = () => focusDesk(useStore.getState());
      function keydown(event) {
        if (!active || event.defaultPrevented || useStore.getState().isDragging) return;
        if (event.key === "Escape") leave();
      }
      window.addEventListener("resize", resize);
      window.addEventListener("keydown", keydown);
      return () => {
        window.removeEventListener("resize", resize);
        window.removeEventListener("keydown", keydown);
      };
    }, [focused, active]);
    if (!active) return null;
    return h("div", { role: "group", "aria-label": "Workstation view", className: "desk-controls", "data-focused": focused },
      focused ? button("back", "Back to studio", leave, true)
        : button("expand", "Desk view", () => focusDesk(useStore.getState()), true),
      focused && button("reset", "Center desk", center));
  };
}
