import { createContext, useContext } from 'solid-js';

export interface WatermarkContextProps {
  add: (ele: HTMLElement) => void;
  remove: (ele: HTMLElement) => void;
}

function voidFunc() {}

const WatermarkContext = createContext<WatermarkContextProps>({
  add: voidFunc,
  remove: voidFunc,
});

export function usePanelRef(panelSelector?: string): (ele: HTMLElement | null) => void {
  const watermark = useContext(WatermarkContext);
  let panelEle: HTMLElement | null = null;
  return (ele: HTMLElement | null) => {
    if (ele) {
      const innerContentEle = (panelSelector ? ele.querySelector(panelSelector) : ele) as HTMLElement | null;
      if (innerContentEle) {
        watermark.add(innerContentEle);
        panelEle = innerContentEle;
      }
    } else if (panelEle) {
      watermark.remove(panelEle);
      panelEle = null;
    }
  };
}

export default WatermarkContext;
