"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

/** Se la chat si rompe si rompe solo lei: il sito resta in piedi e il cliente
 *  trova comunque un contatto. Sulle anteprime mostra anche il motivo. */
export class Paracadute extends Component<{ children: ReactNode; whatsapp: string }, { errore: Error | null }> {
  state = { errore: null as Error | null };
  static getDerivedStateFromError(errore: Error) {
    return { errore };
  }
  componentDidCatch(errore: Error, info: ErrorInfo) {
    console.error("[ai] chat interrotta:", errore.message, info.componentStack);
  }
  render() {
    const { errore } = this.state;
    if (!errore) return this.props.children;
    return (
      <div role="alert" className="flex-1 space-y-4 p-6">
        <p>La chat si è interrotta. Scrivici su WhatsApp oppure ricomincia.</p>
        <div className="flex gap-6 font-semibold">
          <button type="button" className="min-h-[44px] underline underline-offset-4" onClick={() => this.setState({ errore: null })}>
            Ricomincia
          </button>
          <a className="inline-flex min-h-[44px] items-center underline underline-offset-4" href={this.props.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
        {window.location.hostname.endsWith(".vercel.app") && <p className="break-words text-xs opacity-75">{errore.message}</p>}
      </div>
    );
  }
}
