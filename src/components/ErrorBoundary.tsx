import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="page-status" role="alert">
        <h1>Something went wrong</h1>
        <p>Your saved system is safe. Reload the page to try again.</p>
        <button type="button" className="next-button" onClick={() => location.reload()}>
          Reload
        </button>
      </main>
    )
  }
}
