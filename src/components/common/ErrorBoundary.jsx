import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error('BusWink could not render this view:', error, info); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return <main className="error-page" role="alert"><AlertTriangle size={32} /><h1>Let's try that again.</h1><p>This view could not be loaded. Reload the app to reconnect with your workspace.</p><button className="button primary" onClick={() => window.location.reload()}><RefreshCw size={18} />Reload workspace</button></main>;
  }
}
