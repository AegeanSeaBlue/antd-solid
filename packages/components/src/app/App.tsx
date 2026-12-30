import { createContext, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Dynamic } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import styleFn from './style';

export interface MessageHandle {
  key: string;
  destroy: () => void;
  then: (resolve: (handle: MessageHandle) => any) => Promise<void>;
}

export interface MessageInstance {
  open: (config: any) => MessageHandle;
  success: (content: any, duration?: number) => MessageHandle;
  error: (content: any, duration?: number) => MessageHandle;
  info: (content: any, duration?: number) => MessageHandle;
  warning: (content: any, duration?: number) => MessageHandle;
  loading: (content: any, duration?: number) => MessageHandle;
  destroy: (key?: string) => void;
}

export interface NotificationInstance {
  open: (config: any) => MessageHandle;
  success: (config: any) => MessageHandle;
  error: (config: any) => MessageHandle;
  info: (config: any) => MessageHandle;
  warning: (config: any) => MessageHandle;
  destroy: (key?: string) => void;
}

export interface ModalInstance {
  info: (config: any) => MessageHandle;
  success: (config: any) => MessageHandle;
  error: (config: any) => MessageHandle;
  warning: (config: any) => MessageHandle;
  confirm: (config: any) => MessageHandle;
  destroy: (key?: string) => void;
}

export interface AppContextValue {
  message: MessageInstance;
  notification: NotificationInstance;
  modal: ModalInstance;
}

let handleSeed = 0;

function createInertHandle(): MessageHandle {
  const key = `antd-solid-app-${++handleSeed}`;
  const handle = { key, destroy: () => {} } as MessageHandle;
  handle.then = (resolve) => {
    resolve(handle);
    return Promise.resolve();
  };
  return handle;
}

function createMessageStub(): MessageInstance {
  return {
    open: () => createInertHandle(),
    success: () => createInertHandle(),
    error: () => createInertHandle(),
    info: () => createInertHandle(),
    warning: () => createInertHandle(),
    loading: () => createInertHandle(),
    destroy: () => {},
  };
}

function createNotificationStub(): NotificationInstance {
  return {
    open: () => createInertHandle(),
    success: () => createInertHandle(),
    error: () => createInertHandle(),
    info: () => createInertHandle(),
    warning: () => createInertHandle(),
    destroy: () => {},
  };
}

function createModalStub(): ModalInstance {
  return {
    info: () => createInertHandle(),
    success: () => createInertHandle(),
    error: () => createInertHandle(),
    warning: () => createInertHandle(),
    confirm: () => createInertHandle(),
    destroy: () => {},
  };
}

export const AppContext = createContext<AppContextValue>();

export function useApp(): AppContextValue {
  return useContext(AppContext);
}

export interface AppProps {
  prefixCls?: string;
  component?: string | ((props: any) => JSX.Element);
  message?: { maxCount?: number; top?: number | string };
  notification?: { placement?: 'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight'; maxCount?: number };
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
  id?: string;
}

const useStyle = genStyleHooks('App', styleFn as (token: StyleToken) => any, {
  prefixName: 'app',
});

/**
 * App provides the application-level context (message/notification/modal).
 *
 * The instance methods are currently inert handles because overlay components
 * are scheduled for a later milestone; they are safe to call during SSR and
 * return a handle with `key`, `destroy()` and `then()`.
 */
export function App(props: AppProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const contextValue: AppContextValue = {
    message: createMessageStub(),
    notification: createNotificationStub(),
    modal: createModalStub(),
  };

  return (
    <AppContext value={contextValue}>
      <Dynamic
        component={props.component ?? 'div'}
        id={props.id}
        class={[hashId(), prefixCls(), props.class]}
        style={props.style}
      >
        {props.children}
      </Dynamic>
    </AppContext>
  );
}

App.useApp = useApp;

export default App;
