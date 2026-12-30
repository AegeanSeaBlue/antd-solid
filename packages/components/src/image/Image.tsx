import {
  children as resolveChildren,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  For,
  onSettled,
  Show,
  useContext,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import {
  CloseOutlined,
  LeftOutlined,
  RightOutlined,
  RotateLeftOutlined,
  RotateRightOutlined,
  SwapOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  EyeOutlined,
} from '@antd-solid/icons';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { mergeStyles, toCssLength } from '../_util/style';
import { useConfig } from '../theme/context';
import { useLocale } from '../locale/useLocale';
import styleFn, { prepareComponentToken } from './style';

export interface ImagePreviewConfig {
  open?: boolean;
  visible?: boolean;
  onOpenChange?: (open: boolean) => void;
  onVisibleChange?: (open: boolean, prevOpen: boolean) => void;
  src?: string;
  mask?: boolean;
  maskClassName?: string;
  rootClassName?: string;
  cover?: JSX.Element | false | { coverNode?: JSX.Element; placement?: 'top' | 'bottom' | 'center' };
  [key: string]: any;
}

export interface ImageClassNames {
  root?: string;
  image?: string;
  cover?: string;
  placeholder?: string;
  popup?: { root?: string; mask?: string } | string;
}
export interface ImageStyles {
  root?: JSX.CSSProperties | string;
  image?: JSX.CSSProperties | string;
  cover?: JSX.CSSProperties | string;
  placeholder?: JSX.CSSProperties | string;
  popup?: { root?: JSX.CSSProperties | string; mask?: JSX.CSSProperties | string } | JSX.CSSProperties | string;
}

export interface ImageProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  wrapperStyle?: JSX.CSSProperties | string;
  classNames?: ImageClassNames;
  styles?: ImageStyles;
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  fallback?: string;
  placeholder?: boolean | JSX.Element;
  preview?: boolean | ImagePreviewConfig;
  srcSet?: string;
  crossOrigin?: '' | 'anonymous' | 'use-credentials';
  decoding?: 'async' | 'auto' | 'sync';
  loading?: 'eager' | 'lazy';
  referrerPolicy?: string;
  sizes?: string;
  useMap?: string;
  draggable?: boolean | 'true' | 'false';
  onError?: (e: Event) => void;
  onLoad?: (e: Event) => void;
  onClick?: (e: MouseEvent) => void;
  id?: string;
  ref?: (el: HTMLElement) => void;
  [key: string]: any;
}

const useStyle = genStyleHooks('Image', styleFn as (token: StyleToken) => any, {
  prefixName: 'image',
  prepareComponentToken,
});

interface GroupItem {
  id: string;
  data: Record<string, any>;
}

interface PreviewGroupContextValue {
  register: (id: string, data: Record<string, any> | (() => Record<string, any>)) => void;
  unregister?: (id: string) => void;
  onPreview: (id: string, src: string, left: number, top: number) => void;
  open?: (id: string, open: boolean) => void;
}

const PreviewGroupContext = createContext<PreviewGroupContextValue | null>(null);
let imageUid = 0;

interface PreviewStateProps {
  prefixCls: string;
  open: boolean;
  src?: string;
  alt?: string;
  fallback?: string;
  imgCommonProps?: Record<string, any>;
  current: number;
  count: number;
  onClose: () => void;
  onChange: (next: number, prev: number) => void;
  mask?: boolean;
  blurClassName?: string;
  classNames?: { root?: string; mask?: string };
  styles?: { root?: JSX.CSSProperties | string; mask?: JSX.CSSProperties | string };
  rootClassName?: string;
  toolbarRender?: (info: { transform: { scale: number; rotate: number; x: boolean; y: boolean } }, actions: { reset: () => void }) => JSX.Element;
}

function ImagePreview(props: PreviewStateProps) {
  const config = useConfig();
  const locale = useLocale('Image', {
    close: 'Close preview',
    prev: 'Previous',
    next: 'Next',
    rotateLeft: 'Rotate left',
    rotateRight: 'Rotate right',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    flipX: 'Flip horizontally',
    flipY: 'Flip vertically',
  });
  const [scale, setScale] = createSignal(1);
  const [rotate, setRotate] = createSignal(0);
  const [flipX, setFlipX] = createSignal(false);
  const [flipY, setFlipY] = createSignal(false);

  const reset = () => {
    setScale(1);
    setRotate(0);
    setFlipX(false);
    setFlipY(false);
  };

  createEffect(
    () => [props.open, props.src, props.current],
    () => reset(),
  );

  onSettled(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!props.open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        props.onClose();
      } else if (e.key === 'ArrowLeft' && props.count > 1) {
        props.onChange((props.current - 1 + props.count) % props.count, props.current);
      } else if (e.key === 'ArrowRight' && props.count > 1) {
        props.onChange((props.current + 1) % props.count, props.current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const previewPrefix = () => `${props.prefixCls}-preview`;
  const transformStyle = (): JSX.CSSProperties => ({
    transform: `scale(${scale() * (flipX() ? -1 : 1)}, ${scale() * (flipY() ? -1 : 1)}) rotate(${rotate()}deg)`,
  });
  const disabledZoomOut = () => scale() <= 0.5;
  const disabledZoomIn = () => scale() >= 50;

  return (
    <Show when={props.open}>
      <div
        class={[`${props.prefixCls}-preview`, props.rootClassName, props.classNames?.root]}
        style={props.styles?.root as any}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          class={[
            `${previewPrefix()}-mask`,
            props.mask === false ? `${props.prefixCls}-preview-mask-hidden` : '',
            props.blurClassName,
            props.classNames?.mask,
          ]}
          style={props.styles?.mask as any}
          onClick={() => props.onClose()}
        />
        <div
          class={`${previewPrefix()}-body`}
          onClick={(e) => {
            if (e.target === e.currentTarget) props.onClose();
          }}
        >
          <Show when={props.count > 1}>
            <button
              type="button"
              class={`${previewPrefix()}-switch ${previewPrefix()}-switch-prev`}
              aria-label={locale().prev}
              onClick={(e) => {
                e.stopPropagation();
                props.onChange((props.current - 1 + props.count) % props.count, props.current);
              }}
            >
              <LeftOutlined />
            </button>
          </Show>
          <img
            {...(props.imgCommonProps ?? {})}
            class={`${previewPrefix()}-img`}
            src={props.src}
            alt={props.alt}
            draggable={false}
            style={transformStyle()}
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => {
              e.preventDefault();
              const next = scale() + (e.deltaY < 0 ? 0.5 : -0.5);
              setScale(Math.min(50, Math.max(0.5, next)));
            }}
          />
          <Show when={props.count > 1}>
            <button
              type="button"
              class={`${previewPrefix()}-switch ${previewPrefix()}-switch-next`}
              aria-label={locale().next}
              onClick={(e) => {
                e.stopPropagation();
                props.onChange((props.current + 1) % props.count, props.current);
              }}
            >
              <RightOutlined />
            </button>
          </Show>
        </div>
        <button
          type="button"
          class={`${previewPrefix()}-close`}
          aria-label={locale().close}
          onClick={() => props.onClose()}
        >
          <CloseOutlined />
        </button>
        <div class={`${previewPrefix()}-footer`}>
          <div class={`${previewPrefix()}-actions`}>
            <button
              type="button"
              class={[`${previewPrefix()}-actions-action`, disabledZoomOut() && `${previewPrefix()}-actions-action-disabled`]}
              aria-label={locale().zoomOut}
              onClick={() => !disabledZoomOut() && setScale(Math.max(0.5, scale() - 0.5))}
            >
              <ZoomOutOutlined />
            </button>
            <button
              type="button"
              class={[`${previewPrefix()}-actions-action`, disabledZoomIn() && `${previewPrefix()}-actions-action-disabled`]}
              aria-label={locale().zoomIn}
              onClick={() => !disabledZoomIn() && setScale(Math.min(50, scale() + 0.5))}
            >
              <ZoomInOutlined />
            </button>
            <button
              type="button"
              class={`${previewPrefix()}-actions-action`}
              aria-label={locale().rotateLeft}
              onClick={() => setRotate(rotate() - 90)}
            >
              <RotateLeftOutlined />
            </button>
            <button
              type="button"
              class={`${previewPrefix()}-actions-action`}
              aria-label={locale().rotateRight}
              onClick={() => setRotate(rotate() + 90)}
            >
              <RotateRightOutlined />
            </button>
            <button
              type="button"
              class={`${previewPrefix()}-actions-action`}
              aria-label={locale().flipX}
              onClick={() => setFlipX(!flipX())}
            >
              <SwapOutlined />
            </button>
            <button
              type="button"
              class={`${previewPrefix()}-actions-action`}
              aria-label={locale().flipY}
              onClick={() => setFlipY(!flipY())}
            >
              <SwapOutlined rotate={90} />
            </button>
            {props.toolbarRender?.({ transform: { scale: scale(), rotate: rotate(), x: flipX(), y: flipY() } }, { reset })}
          </div>
          <Show when={props.count > 1}>
            <div class={`${previewPrefix()}-progress`}>
              {props.current + 1} / {props.count}
            </div>
          </Show>
        </div>
      </div>
    </Show>
  );
}

export function Image(props: ImageProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const locale = useLocale('Image', { preview: 'Preview image' });
  const group = useContext(PreviewGroupContext);
  const id = `image-${++imageUid}`;

  const previewConfig = (): ImagePreviewConfig | false => {
    if (props.preview === false) return false;
    return typeof props.preview === 'object' ? props.preview : {};
  };
  const canPreview = () => previewConfig() !== false;

  const [internalOpen, setInternalOpen] = createSignal(false);
  const [error, setError] = createSignal(false);
  const [currentSrc, setCurrentSrc] = createSignal<string | undefined>(props.src);
  const [loaded, setLoaded] = createSignal(!(props.placeholder && props.placeholder !== true));

  createEffect(
    () => props.src,
    (src) => {
      setCurrentSrc(src);
      setError(false);
      setLoaded(!(props.placeholder && props.placeholder !== true));
    },
  );

  const previewSrc = () => {
    const cfg = previewConfig();
    if (cfg && cfg.src) return cfg.src;
    return props.src;
  };
  const currentPreviewSrc = () => {
    const cfg = previewConfig();
    return cfg && cfg.src ? cfg.src : (currentSrc() ?? props.src);
  };
  const imgCommonProps = () => {
    const result: Record<string, any> = {};
    const keys = ['crossOrigin', 'decoding', 'draggable', 'loading', 'referrerPolicy', 'sizes', 'srcSet', 'useMap', 'alt'];
    for (const key of keys) {
      if ((props as any)[key] !== undefined) result[key] = (props as any)[key];
    }
    return result;
  };

  // register in preview group synchronously during render (plain array in group)
  if (group && canPreview()) {
    group.register(id, () => ({ ...imgCommonProps(), src: previewSrc() }));
  }

  const open = () => {
    const cfg = previewConfig();
    if (cfg && cfg.open !== undefined) return cfg.open;
    if (cfg && cfg.visible !== undefined) return cfg.visible;
    return internalOpen();
  };
  const setOpen = (next: boolean) => {
    if (group) {
      group.open?.(id, next);
      return;
    }
    const cfg = previewConfig();
    const prev = open();
    if (cfg && cfg.open === undefined && cfg.visible === undefined) {
      setInternalOpen(next);
    }
    if (cfg) {
      cfg.onOpenChange?.(next);
      cfg.onVisibleChange?.(next, prev);
    }
  };

  const handleClick = (e: MouseEvent) => {
    if (canPreview()) {
      const target = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const left = target.x + target.width / 2;
      const top = target.y + target.height / 2;
      if (group) {
        group.onPreview(id, previewSrc() ?? '', left, top);
      } else {
        setOpen(true);
      }
    }
    props.onClick?.(e);
  };

  const handleError = (e: Event) => {
    props.onError?.(e);
    if (props.fallback && currentSrc() !== props.fallback) {
      setCurrentSrc(props.fallback);
    } else {
      setError(true);
    }
  };

  const coverValue = () => {
    const cfg = previewConfig();
    return cfg ? cfg.cover : undefined;
  };
  const coverNode = () => {
    const cover = coverValue();
    if (cover && typeof cover === 'object' && 'coverNode' in cover) return cover.coverNode;
    return cover as JSX.Element;
  };
  const coverPlacement = () => {
    const cover = coverValue();
    if (cover && typeof cover === 'object' && 'placement' in cover) return cover.placement ?? 'center';
    return 'center';
  };

  const rootClassName = () => [
    prefixCls(),
    hashId(),
    error() && `${prefixCls()}-error`,
    props.rootClassName,
  ];

  const [groupCurrent, setGroupCurrent] = createSignal(0);
  const [groupOpen, setGroupOpen] = createSignal(false);
  // Placeholder for group open binding managed in PreviewGroup; standalone only below.
  void groupCurrent;
  void groupOpen;
  void setGroupCurrent;
  void setGroupOpen;

  const previewConfigValue = () => {
    const cfg = previewConfig();
    return cfg === false ? undefined : cfg;
  };
  const previewOpen = () => open();

  return (
    <>
      <div
        ref={props.ref}
        id={props.id}
        class={[...rootClassName(), props.classNames?.root]}
        style={mergeStyles(
          props.width !== undefined ? { width: toCssLength(props.width) } : undefined,
          props.height !== undefined ? { height: toCssLength(props.height) } : undefined,
          props.wrapperStyle,
          props.styles?.root,
        )}
        onClick={handleClick}
      >
        <img
          {...imgCommonProps()}
          src={currentSrc()}
          width={typeof props.width === 'number' ? props.width : undefined}
          height={typeof props.height === 'number' ? props.height : undefined}
          class={[
            `${prefixCls()}-img`,
            props.placeholder === true && `${prefixCls()}-img-placeholder`,
            props.classNames?.image,
            props.class,
          ]}
          style={mergeStyles(
            props.height !== undefined ? { height: toCssLength(props.height) } : undefined,
            props.styles?.image,
            props.style,
          )}
          onError={handleError}
          onLoad={(e) => {
            setLoaded(true);
            props.onLoad?.(e);
          }}
        />
        <Show when={props.placeholder && props.placeholder !== true && !loaded()}>
          <div class={[`${prefixCls()}-placeholder`, props.classNames?.placeholder]} style={props.styles?.placeholder as any}>
            {props.placeholder}
          </div>
        </Show>
        <Show when={canPreview() && coverValue() !== false}>
          <div
            class={[
              `${prefixCls()}-cover`,
              `${prefixCls()}-cover-${coverPlacement()}`,
              props.classNames?.cover,
            ]}
            style={props.styles?.cover as any}
          >
            {coverNode() ?? <EyeOutlined />}
          </div>
        </Show>
        <Show when={!group && canPreview() && previewOpen()}>
          <ImagePreview
            prefixCls={prefixCls()}
            open={previewOpen()}
            src={currentPreviewSrc()}
            alt={props.alt}
            imgCommonProps={imgCommonProps()}
            current={0}
            count={1}
            onClose={() => setOpen(false)}
            onChange={() => {}}
            mask={previewConfigValue()?.mask !== false}
            blurClassName={previewConfigValue()?.blurClassName}
            rootClassName={previewConfigValue()?.rootClassName}
            classNames={typeof previewConfigValue()?.classNames === 'object' ? previewConfigValue()!.classNames : undefined}
            styles={typeof previewConfigValue()?.styles === 'object' ? previewConfigValue()!.styles : undefined}
            toolbarRender={previewConfigValue()?.toolbarRender}
          />
        </Show>
      </div>
      <Show when={canPreview() && false}>
        <span aria-label={locale().preview} />
      </Show>
    </>
  );
}

/* ----------------------------- PreviewGroup ----------------------------- */

export type PreviewGroupPreview = Omit<ImagePreviewConfig, 'onOpenChange'> & {
  current?: number;
  onChange?: (current: number, prevCurrent: number) => void;
  open?: boolean;
  onOpenChange?: (open: boolean, info: { current: number }) => void;
};

export interface ImagePreviewGroupProps {
  prefixCls?: string;
  previewPrefixCls?: string;
  preview?: PreviewGroupPreview | false;
  items?: Array<{ data: Record<string, any> } & Record<string, any>>;
  children?: JSX.Element;
  fallback?: string;
  classNames?: ImageClassNames;
  styles?: ImageStyles;
  id?: string;
}

export function PreviewGroup(props: ImagePreviewGroupProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);

  const registered: Array<{ id: string; getData: () => Record<string, any> }> = [];
  const itemsFromProps = () => (props.items ?? []).map((item) => item.data ?? item);

  const [internalOpen, setInternalOpen] = createSignal(false);
  const [internalCurrent, setInternalCurrent] = createSignal(0);
  const [registerVersion, setRegisterVersion] = createSignal(0);
  const [mouse, setMouse] = createSignal<{ x: number; y: number } | null>(null);

  const previewCfg = (): ImagePreviewConfig | false => {
    if (props.preview === false) return false;
    return (props.preview as ImagePreviewConfig) ?? {};
  };
  const cfg = () => previewCfg() || {};

  const open = () => {
    const c: any = cfg();
    if (c.open !== undefined) return c.open;
    if (c.visible !== undefined) return c.visible;
    return internalOpen();
  };
  const current = () => {
    const c: any = cfg();
    if (c.current !== undefined) return c.current;
    return internalCurrent();
  };
  const setOpenValue = (next: boolean, keepIndex = false) => {
    const c: any = cfg();
    if (c.open === undefined && c.visible === undefined) setInternalOpen(next);
    if (next && !keepIndex && c.current === undefined) setInternalCurrent(0);
    c.onOpenChange?.(next, { current: current() });
    c.onVisibleChange?.(next, open());
  };
  const setCurrentValue = (next: number) => {
    const c: any = cfg();
    const prev = current();
    if (c.current === undefined) setInternalCurrent(next);
    c.onChange?.(next, prev);
  };

  const allData = () => {
    registerVersion();
    if (props.items) return itemsFromProps();
    return registered.map((r) => r.getData());
  };
  const currentData = () => {
    const list = allData();
    return list[current()] ?? {};
  };

  const ctx: PreviewGroupContextValue & { open?: (id: string, open: boolean) => void } = {
    register: (id, getDataOrData) => {
      registered.push({
        id,
        getData: typeof getDataOrData === 'function' ? (getDataOrData as any) : () => getDataOrData,
      });
    },
    onPreview: (id, src, left, top) => {
      setRegisterVersion((v) => v + 1);
      const list = allData();
      let index = props.items
        ? list.findIndex((item: any) => (item.src ?? item.data?.src) === src)
        : registered.findIndex((item) => item.id === id);
      if (index < 0) index = 0;
      setCurrentValue(index);
      setMouse({ x: left, y: top });
      setOpenValue(true, true);
    },
    open: (_id, next) => {
      setOpenValue(next);
    },
  };

  onSettled(() => {
    setRegisterVersion((v) => v + 1);
  });

  return (
    <PreviewGroupContext value={ctx}>
      <PreviewGroupView
        groupProps={props}
        prefixCls={prefixCls}
        hashId={hashId}
        previewCfg={previewCfg}
        cfg={cfg}
        open={open}
        current={current}
        allData={allData}
        currentData={currentData}
        setOpenValue={setOpenValue}
        setCurrentValue={setCurrentValue}
      />
    </PreviewGroupContext>
  );
}

function PreviewGroupView(props: {
  groupProps: ImagePreviewGroupProps;
  prefixCls: () => string;
  hashId: () => string;
  previewCfg: () => ImagePreviewConfig | false;
  cfg: () => any;
  open: () => boolean;
  current: () => number;
  allData: () => Record<string, any>[];
  currentData: () => Record<string, any>;
  setOpenValue: (next: boolean, keepIndex?: boolean) => void;
  setCurrentValue: (next: number) => void;
}) {
  const resolved = resolveChildren(() => props.groupProps.children);
  const prefix = () => props.prefixCls();

  return (
    <>
      <div class={[props.hashId()]} style={{ display: 'contents' }}>
        {resolved()}
      </div>
      <Show when={props.previewCfg() !== false && props.open()}>
        <ImagePreview
          prefixCls={prefix()}
          open={props.open()}
          src={props.currentData()?.src}
          alt={props.currentData()?.alt}
          imgCommonProps={props.currentData()}
          current={props.current()}
          count={props.allData().length}
          onClose={() => props.setOpenValue(false)}
          onChange={(next) => props.setCurrentValue(next)}
          mask={props.cfg()?.mask !== false}
          blurClassName={props.cfg()?.blurClassName}
          rootClassName={props.cfg()?.rootClassName}
          classNames={typeof props.cfg()?.classNames === 'object' ? props.cfg().classNames : undefined}
          styles={typeof props.cfg()?.styles === 'object' ? props.cfg().styles : undefined}
          toolbarRender={props.cfg()?.toolbarRender}
        />
      </Show>
    </>
  );
}

export type ImageComponent = ((props: ImageProps) => JSX.Element) & {
  PreviewGroup: typeof PreviewGroup;
};

const ImageWithGroup = Object.assign(Image, { PreviewGroup }) as ImageComponent;
export default ImageWithGroup;
