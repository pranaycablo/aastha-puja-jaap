import React from 'react';

// Only the cleanup listener subscribes. Switching tabs need not reconcile
// hundreds of controls just to stop a preview or dismiss a nested dialog.
export const TabVisible = React.createContext(true);

export function OnTabHide({ onHide }: { onHide: () => void }) {
  const visible = React.useContext(TabVisible);
  const latest = React.useRef(onHide);
  React.useLayoutEffect(() => { latest.current = onHide; });
  React.useLayoutEffect(() => {
    if (!visible) latest.current();
  }, [visible]);
  return null;
}
