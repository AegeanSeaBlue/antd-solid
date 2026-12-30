import { hydrate } from '@solidjs/web';
import { StyleProvider } from '@antd-solid/cssinjs';
import App from './App';

hydrate(
  () => (
    <StyleProvider>
      <App />
    </StyleProvider>
  ),
  document.getElementById('root')!,
);
