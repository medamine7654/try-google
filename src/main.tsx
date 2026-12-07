import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Guard against browser extensions throwing when assigning to a getter-only window.fetch
try {
  const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
  if (desc && desc.configurable && desc.get && !desc.set) {
    const origGet = desc.get;
    let overrideFetch: typeof window.fetch | undefined;
    Object.defineProperty(window, 'fetch', {
      configurable: true,
      enumerable: desc.enumerable,
      get() {
        return overrideFetch ?? origGet.call(window);
      },
      set(val: typeof window.fetch) {
        overrideFetch = val;
      },
    });
  }
} catch {
  // Ignore if fetch descriptor cannot be modified
}

createRoot(document.getElementById('root')!).render(<App />);
