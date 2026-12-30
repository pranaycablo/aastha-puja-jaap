import React from 'react';

// Only the cleanup listener subscribes. Switching tabs need not reconcile
// hundreds of controls just to stop a preview or dismiss a nested dialog.
export const TabVisible = React.createContext(true);

const backEvent = 'aastha:tab-dialog-back';

export function dismissTabDialog() {
  return !window.dispatchEvent(new Event(backEvent, { cancelable: true }));
}

// A cached tab must never intercept Back while hidden.
export function DialogBack({ close }: { close: () => void }) {
  const visible = React.useContext(TabVisible);
  React.useLayoutEffect(() => {
    if (!visible) return;
    const back = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    };
    window.addEventListener(backEvent, back);
    window.addEventListener('aastha:close-overlays', close);
    return () => {
      window.removeEventListener(backEvent, back);
      window.removeEventListener('aastha:close-overlays', close);
    };
  }, [visible, close]);
  return null;
}

export function OnTabHide({ onHide }: { onHide: () => void }) {
  const visible = React.useContext(TabVisible);
  const latest = React.useRef(onHide);
  React.useLayoutEffect(() => { latest.current = onHide; });
  React.useLayoutEffect(() => {
    if (!visible) latest.current();
  }, [visible]);
  return null;
}
