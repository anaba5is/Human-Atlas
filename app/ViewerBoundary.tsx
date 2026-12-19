import { Component, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";

export class ViewerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="viewer-recovery">
        <section role="alert">
          <span className="overline">Anatomy Studio</span>
          <h1>The viewer stopped responding.</h1>
          <p>
            Reload this view or open the male atlas with the default layers. Neither option clears
            saved study progress.
          </p>
          <button className="primary" onClick={() => location.reload()}>
            <RotateCcw /> Reload this view
          </button>
          <a href="?body=male">Open the male atlas</a>
        </section>
      </main>
    );
  }
}
