import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { genStyleHooks, type StyleToken } from '../_cssinjs';
import { isNumber, isPlainObject } from '../_util/is';
import { mergeStyles } from '../_util/style';
import { useConfig } from '../theme/context';
import styleFn, { prepareComponentToken } from './style';

export type SkeletonSize = 'small' | 'medium' | 'large' | 'default' | number;

export interface SkeletonTitleProps {
  width?: number | string;
  class?: string;
  style?: JSX.CSSProperties | string;
}
export interface SkeletonParagraphProps {
  rows?: number;
  width?: number | string | Array<number | string>;
  class?: string;
  style?: JSX.CSSProperties | string;
}
export interface SkeletonAvatarProps {
  size?: SkeletonSize;
  shape?: 'circle' | 'square';
  class?: string;
  style?: JSX.CSSProperties | string;
}
export interface SkeletonElementConfig {
  style?: JSX.CSSProperties | string;
  class?: string;
  [key: string]: any;
}

export interface SkeletonClassNames {
  root?: string;
  header?: string;
  section?: string;
  avatar?: string;
  title?: string;
  paragraph?: string;
}
export interface SkeletonStyles {
  root?: JSX.CSSProperties | string;
  header?: JSX.CSSProperties | string;
  section?: JSX.CSSProperties | string;
  avatar?: JSX.CSSProperties | string;
  title?: JSX.CSSProperties | string;
  paragraph?: JSX.CSSProperties | string;
}
export type SkeletonSemanticValue<T> = T | ((info: { props: SkeletonProps }) => T);

export interface SkeletonProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: SkeletonSemanticValue<SkeletonClassNames>;
  styles?: SkeletonSemanticValue<SkeletonStyles>;
  loading?: boolean;
  active?: boolean;
  round?: boolean;
  avatar?: boolean | SkeletonAvatarProps;
  title?: boolean | SkeletonTitleProps;
  paragraph?: boolean | SkeletonParagraphProps;
  children?: JSX.Element;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

export interface SkeletonElementProps {
  prefixCls?: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  size?: SkeletonSize;
  shape?: 'circle' | 'square' | 'round';
  active?: boolean;
}

export interface SkeletonButtonProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: { root?: string; content?: string };
  styles?: { root?: JSX.CSSProperties | string; content?: JSX.CSSProperties | string };
  active?: boolean;
  block?: boolean;
  size?: SkeletonSize;
  shape?: 'circle' | 'square' | 'round';
  id?: string;
  ref?: (el: HTMLElement) => void;
}

export interface SkeletonAvatarComponentProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: { root?: string; content?: string };
  styles?: { root?: JSX.CSSProperties | string; content?: JSX.CSSProperties | string };
  active?: boolean;
  size?: SkeletonSize;
  shape?: 'circle' | 'square' | 'round';
  id?: string;
  ref?: (el: HTMLElement) => void;
}

export interface SkeletonInputProps extends SkeletonButtonProps {}

export interface SkeletonImageProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: { root?: string; content?: string };
  styles?: { root?: JSX.CSSProperties | string; content?: JSX.CSSProperties | string };
  active?: boolean;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

export interface SkeletonNodeProps {
  prefixCls?: string;
  class?: string;
  rootClassName?: string;
  style?: JSX.CSSProperties | string;
  classNames?: { root?: string; content?: string };
  styles?: { root?: JSX.CSSProperties | string; content?: JSX.CSSProperties | string };
  active?: boolean;
  children?: JSX.Element;
  id?: string;
  ref?: (el: HTMLElement) => void;
}

const useStyle = genStyleHooks('Skeleton', styleFn as (token: StyleToken) => any, {
  prefixName: 'skeleton',
  prepareComponentToken,
});

function SkeletonElement(props: {
  prefixCls: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  size?: SkeletonSize;
  shape?: string;
}) {
  const sizeCls = () => ({
    [`${props.prefixCls}-lg`]: props.size === 'large',
    [`${props.prefixCls}-sm`]: props.size === 'small',
  });
  const shapeCls = () => ({
    [`${props.prefixCls}-circle`]: props.shape === 'circle',
    [`${props.prefixCls}-square`]: props.shape === 'square',
    [`${props.prefixCls}-round`]: props.shape === 'round',
  });
  const sizeStyle = () => {
    if (isNumber(props.size)) {
      return {
        width: `${props.size}px`,
        height: `${props.size}px`,
        'line-height': `${props.size}px`,
      };
    }
    return {};
  };
  return (
    <span
      class={[props.prefixCls, props.class, sizeCls(), shapeCls()]}
      style={mergeStyles(sizeStyle(), props.style)}
    />
  );
}

function SkeletonTitle(props: {
  prefixCls: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  width?: number | string;
}) {
  return (
    <h3
      class={[props.prefixCls, props.class]}
      style={mergeStyles(
        props.width !== undefined
          ? { width: isNumber(props.width) ? `${props.width}px` : props.width }
          : undefined,
        props.style,
      )}
    />
  );
}

function SkeletonParagraph(props: {
  prefixCls: string;
  class?: string;
  style?: JSX.CSSProperties | string;
  rows?: number;
  width?: number | string | Array<number | string>;
}) {
  const rows = () => props.rows ?? 2;
  const getWidth = (index: number) => {
    const width = props.width;
    if (Array.isArray(width)) return width[index];
    if (rows() - 1 === index) return width;
    return undefined;
  };
  return (
    <ul class={[props.prefixCls, props.class]} style={props.style}>
      <For each={Array.from({ length: rows() }, (_, i) => i)}>
        {(index) => (
          <li
            style={
              getWidth(index) !== undefined
                ? { width: isNumber(getWidth(index)) ? `${getWidth(index)}px` : (getWidth(index) as string) }
                : undefined
            }
          />
        )}
      </For>
    </ul>
  );
}

function getComponentProps(prop: unknown): Record<string, any> {
  return isPlainObject(prop) ? prop : {};
}

function SkeletonImpl(props: SkeletonProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const isLoading = () => props.loading === undefined || !!props.loading;
  const avatar = () => props.avatar ?? false;
  const title = () => props.title ?? true;
  const paragraph = () => props.paragraph ?? true;
  const hasAvatar = () => !!avatar();
  const hasTitle = () => !!title();
  const hasParagraph = () => !!paragraph();

  const resolveSemantic = <T,>(value: SkeletonSemanticValue<T> | undefined): T =>
    (typeof value === 'function' ? (value as (info: { props: SkeletonProps }) => T)({ props }) : value) ??
    ({} as T);
  const cn = () => resolveSemantic(props.classNames);
  const sty = () => resolveSemantic(props.styles);

  const avatarBasic = () => {
    if (hasTitle() && !hasParagraph()) {
      return { size: 'large' as const, shape: 'square' as const };
    }
    return { size: 'large' as const, shape: 'circle' as const };
  };
  const titleBasic = () => {
    if (!hasAvatar() && hasParagraph()) return { width: '38%' };
    if (hasAvatar() && hasParagraph()) return { width: '50%' };
    return {};
  };
  const paragraphBasic = () => {
    const basic: Record<string, any> = {};
    if (!hasAvatar() || !hasTitle()) basic.width = '61%';
    basic.rows = !hasAvatar() && hasTitle() ? 3 : 2;
    return basic;
  };

  const rootClass = () => [
    prefixCls(),
    hashId(),
    hasAvatar() && `${prefixCls()}-with-avatar`,
    props.active && `${prefixCls()}-active`,
    config.direction === 'rtl' && `${prefixCls()}-rtl`,
    props.round && `${prefixCls()}-round`,
    cn().root,
    props.class,
    props.rootClassName,
  ];

  return (
    <Show
      when={isLoading()}
      fallback={(props.children as JSX.Element) ?? null}
    >
      <div
        ref={props.ref}
        id={props.id}
        class={rootClass()}
        style={mergeStyles(sty().root, props.style)}
      >
        <Show when={hasAvatar()}>
          <div class={[cn().header, `${prefixCls()}-header`]} style={sty().header}>
            <SkeletonElement
              prefixCls={`${prefixCls()}-avatar`}
              class={cn().avatar}
              style={sty().avatar}
              {...avatarBasic()}
              {...getComponentProps(avatar())}
            />
          </div>
        </Show>
        <Show when={hasTitle() || hasParagraph()}>
          <div class={[cn().section, `${prefixCls()}-section`]} style={sty().section}>
            <Show when={hasTitle()}>
              <SkeletonTitle
                prefixCls={`${prefixCls()}-title`}
                class={cn().title}
                style={sty().title}
                {...titleBasic()}
                {...getComponentProps(title())}
              />
            </Show>
            <Show when={hasParagraph()}>
              <SkeletonParagraph
                prefixCls={`${prefixCls()}-paragraph`}
                class={cn().paragraph}
                style={sty().paragraph}
                {...paragraphBasic()}
                {...getComponentProps(paragraph())}
              />
            </Show>
          </div>
        </Show>
      </div>
    </Show>
  );
}

function useMergedSize(customSize: () => SkeletonSize | undefined) {
  const config = useConfig();
  return () => customSize() ?? (config.componentSize === 'small' ? 'small' : config.componentSize === 'large' ? 'large' : 'medium');
}

function SkeletonButton(props: SkeletonButtonProps) {
  const config = useConfig();
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const mergedSize = useMergedSize(() => props.size);
  const cls = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-element`,
    props.active && `${prefixCls()}-active`,
    props.block && `${prefixCls()}-block`,
    props.classNames?.root,
    props.class,
    props.rootClassName,
  ];
  return (
    <div ref={props.ref} id={props.id} class={cls()} style={props.styles?.root}>
      <SkeletonElement
        prefixCls={`${prefixCls()}-button`}
        class={props.classNames?.content}
        style={mergeStyles(props.styles?.content, props.style)}
        size={mergedSize()}
        shape={props.shape}
      />
    </div>
  );
}

function SkeletonAvatar(props: SkeletonAvatarComponentProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const mergedSize = useMergedSize(() => props.size);
  const cls = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-element`,
    props.active && `${prefixCls()}-active`,
    props.classNames?.root,
    props.class,
    props.rootClassName,
  ];
  return (
    <div ref={props.ref} id={props.id} class={cls()} style={props.styles?.root}>
      <SkeletonElement
        prefixCls={`${prefixCls()}-avatar`}
        class={props.classNames?.content}
        style={mergeStyles(props.styles?.content, props.style)}
        shape={props.shape ?? 'circle'}
        size={mergedSize()}
      />
    </div>
  );
}

function SkeletonInput(props: SkeletonInputProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const mergedSize = useMergedSize(() => props.size);
  const cls = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-element`,
    props.active && `${prefixCls()}-active`,
    props.block && `${prefixCls()}-block`,
    props.classNames?.root,
    props.class,
    props.rootClassName,
  ];
  return (
    <div ref={props.ref} id={props.id} class={cls()} style={props.styles?.root}>
      <SkeletonElement
        prefixCls={`${prefixCls()}-input`}
        class={props.classNames?.content}
        style={mergeStyles(props.styles?.content, props.style)}
        size={mergedSize()}
        shape={props.shape}
      />
    </div>
  );
}

function SkeletonImage(props: SkeletonImageProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const cls = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-element`,
    props.active && `${prefixCls()}-active`,
    props.classNames?.root,
    props.class,
    props.rootClassName,
  ];
  return (
    <div ref={props.ref} id={props.id} class={cls()} style={props.styles?.root}>
      <div
        class={[props.classNames?.content, `${prefixCls()}-image`]}
        style={mergeStyles(props.styles?.content, props.style)}
      >
        <svg
          viewBox="0 0 1098 1024"
          xmlns="http://www.w3.org/2000/svg"
          class={`${prefixCls()}-image-svg`}
          aria-hidden="true"
          {...({ focusable: 'false' } as any)}
        >
          <title>Image placeholder</title>
          <path
            d="M365.7 329.1q0 45.8-32 77.7t-77.7 32-77.7-32-32-77.7 32-77.6 77.7-32 77.7 32 32 77.6M951 548.6v256H146.3V694.9L329 512l91.5 91.4L713 311zm54.8-402.3H91.4q-7.4 0-12.8 5.4T73 164.6v694.8q0 7.5 5.5 12.9t12.8 5.4h914.3q7.5 0 12.9-5.4t5.4-12.9V164.6q0-7.5-5.4-12.9t-12.9-5.4m91.4 18.3v694.8q0 37.8-26.8 64.6t-64.6 26.9H91.4q-37.7 0-64.6-26.9T0 859.4V164.6q0-37.8 26.8-64.6T91.4 73h914.3q37.8 0 64.6 26.9t26.8 64.6"
            class={`${prefixCls()}-image-path`}
          />
        </svg>
      </div>
    </div>
  );
}

function SkeletonNode(props: SkeletonNodeProps) {
  const { prefixCls, hashId } = useStyle(() => props.prefixCls);
  const cls = () => [
    prefixCls(),
    hashId(),
    `${prefixCls()}-element`,
    props.active && `${prefixCls()}-active`,
    props.classNames?.root,
    props.class,
    props.rootClassName,
  ];
  return (
    <div ref={props.ref} id={props.id} class={cls()} style={props.styles?.root}>
      <div
        class={[props.classNames?.content, `${prefixCls()}-node`]}
        style={mergeStyles(props.styles?.content, props.style)}
      >
        {props.children}
      </div>
    </div>
  );
}

export type SkeletonComponent = ((props: SkeletonProps) => JSX.Element) & {
  Button: typeof SkeletonButton;
  Avatar: typeof SkeletonAvatar;
  Input: typeof SkeletonInput;
  Image: typeof SkeletonImage;
  Node: typeof SkeletonNode;
};

export const Skeleton = Object.assign(SkeletonImpl, {
  Button: SkeletonButton,
  Avatar: SkeletonAvatar,
  Input: SkeletonInput,
  Image: SkeletonImage,
  Node: SkeletonNode,
}) as SkeletonComponent;

export default Skeleton;
