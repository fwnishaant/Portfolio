"use client";

import { Component, type ReactNode } from "react";

/**
 * Contains any failure of the 3D layer (chunk download, WebGL renderer creation, font fetch,
 * shader errors) so it can never take the page content down with it.
 */
export class SceneErrorBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
