import { render } from '@solidjs/web';
import 'highlight.js/styles/github-dark.css';
import './styles.css';
import DocsApp from './app';

render(() => <DocsApp />, document.getElementById('root')!);
