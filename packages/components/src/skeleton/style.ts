import type { CSSObject } from '@antd-solid/cssinjs';
import type { AliasToken } from '../theme/interface';

export function prepareComponentToken(token: AliasToken): Record<string, any> {
  const gradientFromColor = token.colorFillContent;
  const gradientToColor = token.colorFill;
  return {
    color: gradientFromColor,
    colorGradientEnd: gradientToColor,
    gradientFromColor,
    gradientToColor,
    titleHeight: token.controlHeight / 2,
    blockRadius: token.borderRadiusSM,
    paragraphMarginTop: token.marginLG + token.marginXXS,
    paragraphLiHeight: token.controlHeight / 2,
  };
}

export default function styleFn(token: AliasToken & Record<string, any>): CSSObject {
  const {
    componentCls,
    controlHeight,
    controlHeightLG,
    controlHeightSM,
    controlHeightXS,
    gradientFromColor,
    padding,
    marginSM,
    borderRadius,
    titleHeight,
    blockRadius,
    paragraphLiHeight,
    paragraphMarginTop,
  } = token;

  const avatarCls = `${componentCls}-avatar`;
  const titleCls = `${componentCls}-title`;
  const paragraphCls = `${componentCls}-paragraph`;
  const buttonCls = `${componentCls}-button`;
  const inputCls = `${componentCls}-input`;
  const nodeCls = `${componentCls}-node`;
  const imageCls = `${componentCls}-image`;
  const imageSizeBase = controlHeight * 1.5;
  const loadingBackground = `linear-gradient(90deg, ${gradientFromColor} 25%, ${token.gradientToColor} 37%, ${gradientFromColor} 63%)`;

  const sizeStyle = (size: number) => ({
    width: size,
    height: size,
    lineHeight: size,
  });

  const loadingStyle = {
    background: loadingBackground,
    backgroundSize: '400% 100%',
    animationName: 'ant-skeleton-loading',
    animationDuration: '1.4s',
    animationTimingFunction: 'ease',
    animationIterationCount: 'infinite',
  };

  const buttonSize = (size: number) => ({
    width: size * 2,
    minWidth: size * 2,
    height: size,
    lineHeight: size,
  });

  return {
    '@keyframes ant-skeleton-loading': {
      '0%': {
        backgroundPosition: '100% 50%',
      },
      '100%': {
        backgroundPosition: '0 50%',
      },
    },
    [componentCls]: {
      display: 'table',
      width: '100%',
      [`${componentCls}-header`]: {
        display: 'table-cell',
        paddingInlineEnd: padding,
        verticalAlign: 'top',
        [avatarCls]: {
          display: 'inline-block',
          verticalAlign: 'top',
          background: gradientFromColor,
          ...sizeStyle(controlHeight),
        },
        [`${avatarCls}-circle`]: {
          borderRadius: '50%',
        },
        [`${avatarCls}-lg`]: {
          ...sizeStyle(controlHeightLG),
        },
        [`${avatarCls}-sm`]: {
          ...sizeStyle(controlHeightSM),
        },
      },
      [`${componentCls}-section`]: {
        display: 'table-cell',
        width: '100%',
        verticalAlign: 'top',
        [titleCls]: {
          width: '100%',
          height: titleHeight,
          background: gradientFromColor,
          borderRadius: blockRadius,
          [`+ ${paragraphCls}`]: {
            marginBlockStart: controlHeightSM,
          },
        },
        [paragraphCls]: {
          padding: 0,
          '> li': {
            width: '100%',
            height: paragraphLiHeight,
            listStyle: 'none',
            background: gradientFromColor,
            borderRadius: blockRadius,
            '+ li': {
              marginBlockStart: controlHeightXS,
            },
          },
        },
        [`${paragraphCls}> li:last-child:not(:first-child):not(:nth-child(2))`]: {
          width: '61%',
        },
      },
      [`&-round ${componentCls}-section`]: {
        [`${titleCls}, ${paragraphCls} > li`]: {
          borderRadius,
        },
      },
    },
    [`${componentCls}-with-avatar ${componentCls}-section`]: {
      [titleCls]: {
        marginBlockStart: marginSM,
        [`+ ${paragraphCls}`]: {
          marginBlockStart: paragraphMarginTop,
        },
      },
    },
    [`${componentCls}${componentCls}-element`]: {
      display: 'inline-block',
      width: 'auto',
      [buttonCls]: {
        display: 'inline-block',
        verticalAlign: 'top',
        background: gradientFromColor,
        borderRadius: token.borderRadiusSM,
        ...buttonSize(controlHeight),
      },
      [`${buttonCls}-circle`]: {
        width: controlHeight,
        minWidth: controlHeight,
        borderRadius: '50%',
      },
      [`${buttonCls}-round`]: {
        borderRadius: controlHeight,
      },
      [`${buttonCls}-lg`]: {
        ...buttonSize(controlHeightLG),
      },
      [`${buttonCls}-lg${buttonCls}-circle`]: {
        width: controlHeightLG,
        minWidth: controlHeightLG,
        borderRadius: '50%',
      },
      [`${buttonCls}-lg${buttonCls}-round`]: {
        borderRadius: controlHeightLG,
      },
      [`${buttonCls}-sm`]: {
        ...buttonSize(controlHeightSM),
      },
      [`${buttonCls}-sm${buttonCls}-circle`]: {
        width: controlHeightSM,
        minWidth: controlHeightSM,
        borderRadius: '50%',
      },
      [`${buttonCls}-sm${buttonCls}-round`]: {
        borderRadius: controlHeightSM,
      },
      [avatarCls]: {
        display: 'inline-block',
        verticalAlign: 'top',
        background: gradientFromColor,
        ...sizeStyle(controlHeight),
      },
      [`${avatarCls}-circle`]: {
        borderRadius: '50%',
      },
      [`${avatarCls}-lg`]: {
        ...sizeStyle(controlHeightLG),
      },
      [`${avatarCls}-sm`]: {
        ...sizeStyle(controlHeightSM),
      },
      [inputCls]: {
        display: 'inline-block',
        verticalAlign: 'top',
        background: gradientFromColor,
        borderRadius: token.borderRadiusSM,
        width: controlHeight * 5,
        minWidth: controlHeight * 5,
        height: controlHeight,
        lineHeight: controlHeight,
      },
      [`${inputCls}-lg`]: {
        width: controlHeightLG * 5,
        minWidth: controlHeightLG * 5,
        height: controlHeightLG,
        lineHeight: controlHeightLG,
      },
      [`${inputCls}-sm`]: {
        width: controlHeightSM * 5,
        minWidth: controlHeightSM * 5,
        height: controlHeightSM,
        lineHeight: controlHeightSM,
      },
      [nodeCls]: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        verticalAlign: 'middle',
        background: gradientFromColor,
        borderRadius: token.borderRadiusSM,
        ...sizeStyle(imageSizeBase * 2),
      },
      [imageCls]: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        verticalAlign: 'middle',
        background: gradientFromColor,
        borderRadius: token.borderRadiusSM,
        ...sizeStyle(imageSizeBase * 2),
        [`${imageCls}-path`]: {
          fill: '#bfbfbf',
        },
        [`${imageCls}-svg`]: {
          width: imageSizeBase,
          height: imageSizeBase,
          maxWidth: imageSizeBase * 4,
          maxHeight: imageSizeBase * 4,
        },
      },
    },
    [`${componentCls}${componentCls}-block`]: {
      width: '100%',
      [buttonCls]: {
        width: '100%',
      },
      [inputCls]: {
        width: '100%',
      },
    },
    [`${componentCls}${componentCls}-active`]: {
      [`
        ${titleCls},
        ${paragraphCls} > li,
        ${avatarCls},
        ${buttonCls},
        ${inputCls},
        ${nodeCls},
        ${imageCls}
      `]: {
        ...loadingStyle,
      },
    },
  };
}
