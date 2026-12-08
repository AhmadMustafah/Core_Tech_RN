type VoidFn = () => void;

let beginRequest: VoidFn = () => undefined;
let endRequest: VoidFn = () => undefined;

export const bindLoadingBridge = (begin: VoidFn, end: VoidFn) => {
  beginRequest = begin;
  endRequest = end;
};

export const notifyRequestStart = () => {
  beginRequest();
};

export const notifyRequestEnd = () => {
  endRequest();
};
