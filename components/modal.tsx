'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './icons';

export function Modal({ title, eyebrow, close, children }: { title: string; eyebrow: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement;
    node?.showModal();
    return () => {
      node?.close();
      if (previous instanceof HTMLElement || previous instanceof SVGElement) previous.focus();
    };
  }, []);
  return <dialog ref={dialog} className="modal" aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="modal-inner">
      <header className="modal-heading"><div><div className="eyebrow">{eyebrow}</div><h2 id="dialog-title">{title}</h2></div>
        <button className="icon-button" type="button" aria-label="Close dialog" onClick={close}><Icon name="close"/></button></header>
      {children}
    </div>
  </dialog>;
}
