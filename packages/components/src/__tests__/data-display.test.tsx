import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal, flush } from 'solid-js';
import {
  Avatar,
  Badge,
  Card,
  Carousel,
  Collapse,
  ConfigProvider,
  Description,
  Descriptions,
  Empty,
  Image,
  PreviewGroup,
  Tag,
  zhCN,
} from '../index';

describe('Empty', () => {
  it('renders default image, description, footer and custom image string', () => {
    const { container, getByText } = render(() => (
      <Empty>
        <button type="button">Create</button>
      </Empty>
    ));
    expect(container.querySelector('.ant-empty')).toBeTruthy();
    expect(container.querySelector('.ant-empty-image svg')).toBeTruthy();
    expect(container.querySelector('.ant-empty-description')?.textContent).toBeTruthy();
    expect(container.querySelector('.ant-empty-footer button')).toBeTruthy();
    expect(getByText('Create')).toBeTruthy();

    const simple = render(() => <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={false} />);
    expect(simple.container.querySelector('.ant-empty-normal')).toBeTruthy();
    expect(simple.container.querySelector('.ant-empty-description')).toBeNull();

    const custom = render(() => <Empty image="https://example.com/empty.png" description="Nope" />);
    const img = custom.container.querySelector('.ant-empty-image img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('https://example.com/empty.png');
    expect(img.getAttribute('draggable')).toBe('false');
  });

  it('uses localized description from ConfigProvider', () => {
    const { container } = render(() => (
      <ConfigProvider locale={zhCN}>
        <Empty />
      </ConfigProvider>
    ));
    expect(container.querySelector('.ant-empty-description')?.textContent).toBe('暂无数据');
  });
});

describe('Tag', () => {
  it('renders variants, preset/status/custom colors and closes', () => {
    const onClose = vi.fn();
    const { container } = render(() => (
      <div>
        <Tag>Default</Tag>
        <Tag color="success" variant="outlined">
          Success
        </Tag>
        <Tag color="blue" variant="solid">
          Blue
        </Tag>
        <Tag color="pink-inverse">Pink</Tag>
        <Tag color="#123456" variant="outlined">
          Custom
        </Tag>
        <Tag closable onClose={onClose}>
          Close me
        </Tag>
      </div>
    ));
    const tags = container.querySelectorAll('.ant-tag');
    expect(tags[0].className).toContain('ant-tag-filled');
    expect(tags[1].className).toContain('ant-tag-success');
    expect(tags[1].className).toContain('ant-tag-outlined');
    expect(tags[2].className).toContain('ant-tag-solid');
    expect(tags[3].className).toContain('ant-tag-solid');
    expect(tags[3].className).not.toContain('ant-tag-pink-inverse');
    expect((tags[4] as HTMLElement).style.color).toBeTruthy();
    const closeIcon = container.querySelector('.ant-tag-close-icon') as HTMLElement;
    fireEvent.click(closeIcon);
    flush();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(tags[5].className).toContain('ant-tag-hidden');
  });

  it('supports closable disabled and href/icon/closeIcon', () => {
    const onClick = vi.fn();
    const { container } = render(() => (
      <div>
        <Tag href="https://example.com" target="_blank" icon={<span class="my-icon">I</span>}>
          Link
        </Tag>
        <Tag disabled href="/foo">
          Disabled Link
        </Tag>
        <Tag closable closeIcon={<span class="custom-close">x</span>} disabled>
          Disabled close
        </Tag>
        <Tag onClick={onClick}>Clickable</Tag>
      </div>
    ));
    const link = container.querySelector('a.ant-tag') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('https://example.com');
    expect(container.querySelector('.ant-tag > svg, .my-icon')).toBeTruthy();
    const disabled = container.querySelectorAll('a.ant-tag')[1];
    expect(disabled.getAttribute('href')).toBeNull();
    expect(disabled.getAttribute('aria-disabled')).toBe('true');
    expect(container.querySelector('.custom-close')).toBeTruthy();
    const tags = container.querySelectorAll('.ant-tag');
    fireEvent.click(tags[3]);
    flush();
    expect(onClick).toHaveBeenCalled();
  });

  it('CheckableTag toggles via click and keyboard; group supports single/multiple', () => {
    const onChange = vi.fn();
    const { container } = render(() => <Tag.CheckableTag checked={false} onChange={onChange}>Tag</Tag.CheckableTag>);
    const el = container.querySelector('.ant-tag-checkable') as HTMLElement;
    expect(el.getAttribute('role')).toBe('checkbox');
    expect(el.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(el);
    expect(onChange).toHaveBeenCalledWith(true);
    fireEvent.keyDown(el, { key: ' ' });
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(true);

    const onGroupChange = vi.fn();
    const { container: groupContainer } = render(() => (
      <Tag.CheckableTagGroup
        multiple
        defaultValue={['a']}
        options={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
        onChange={onGroupChange}
      />
    ));
    const items = groupContainer.querySelectorAll('.ant-tag-checkable');
    expect(items.length).toBe(2);
    expect(items[0].getAttribute('aria-checked')).toBe('true');
    fireEvent.click(items[1]);
    flush();
    expect(onGroupChange).toHaveBeenCalledWith(['a', 'b']);
  });
});

describe('Badge / Badge.Ribbon', () => {
  it('renders count overflow, dot, showZero, status and custom color', () => {
    const { container } = render(() => (
      <div>
        <Badge count={100}>
          <span>Box</span>
        </Badge>
        <Badge count={0} showZero size="small" />
        <Badge dot />
        <Badge status="success" text="Success" />
        <Badge color="#123456" count={5}>
          <span>Custom</span>
        </Badge>
        <Badge count={10} offset={[4, 6]} title="title">
          <span>Offset</span>
        </Badge>
        <Badge count={null} />
      </div>
    ));
    const counts = container.querySelectorAll('.ant-badge-count');
    expect(counts[0].textContent).toContain('99');
    expect(counts[0].textContent).toContain('+');
    expect(counts[1].className).toContain('ant-badge-count-sm');
    expect(counts[1].textContent).toBe('0');
    expect(container.querySelector('.ant-badge-dot')).toBeTruthy();
    const status = container.querySelector('.ant-badge-status');
    expect(status).toBeTruthy();
    expect(container.querySelector('.ant-badge-status-success')).toBeTruthy();
    expect(container.querySelector('.ant-badge-status-text')?.textContent).toBe('Success');
    const custom = container.querySelectorAll('.ant-badge-count')[2] as HTMLElement;
    expect(custom.style.background).toBe('rgb(18, 52, 86)');
    const offset = container.querySelectorAll('.ant-badge-count')[3] as HTMLElement;
    expect(offset.style.marginTop).toBe('6px');
    expect(offset.style.insetInlineEnd).toBe('-4px');
    expect(container.querySelectorAll('.ant-badge-not-a-wrapper').length).toBeGreaterThan(0);
  });

  it('Ribbon supports placements and colors', () => {
    const { container } = render(() => (
      <div>
        <Badge.Ribbon text="Hot">
          <Card>Content</Card>
        </Badge.Ribbon>
        <Badge.Ribbon text="New" placement="start" color="red">
          <Card>Other</Card>
        </Badge.Ribbon>
        <Badge.Ribbon text="Custom" color="#ff00aa">
          <Card>Third</Card>
        </Badge.Ribbon>
      </div>
    ));
    const ribbons = container.querySelectorAll('.ant-ribbon');
    expect(ribbons[0].className).toContain('ant-ribbon-placement-end');
    expect(ribbons[0].querySelector('.ant-ribbon-content')?.textContent).toBe('Hot');
    expect(ribbons[0].querySelector('.ant-ribbon-corner')).toBeTruthy();
    expect(ribbons[1].className).toContain('ant-ribbon-placement-start');
    expect(ribbons[1].className).toContain('ant-ribbon-color-red');
    expect((ribbons[2] as HTMLElement).style.background).toBe('rgb(255, 0, 170)');
    expect(container.querySelectorAll('.ant-ribbon-wrapper').length).toBe(3);
  });
});

describe('Avatar', () => {
  it('renders text, icon, image, size and shape', () => {
    const { container } = render(() => (
      <div>
        <Avatar size="small">SM</Avatar>
        <Avatar size="large" shape="square">
          LG
        </Avatar>
        <Avatar size={64} icon={<span class="icon">i</span>} />
        <Avatar src="https://example.com/a.png" alt="A" />
        <Avatar size={{ md: 40 }}>Resp</Avatar>
      </div>
    ));
    const avatars = container.querySelectorAll('.ant-avatar');
    expect(avatars[0].className).toContain('ant-avatar-sm');
    expect(avatars[1].className).toContain('ant-avatar-lg');
    expect(avatars[1].className).toContain('ant-avatar-square');
    expect((avatars[2] as HTMLElement).style.width).toBe('64px');
    expect(avatars[2].className).toContain('ant-avatar-icon');
    expect(avatars[3].className).toContain('ant-avatar-image');
    expect(avatars[3].querySelector('img')?.getAttribute('alt')).toBe('A');
    expect(avatars[4].querySelector('.ant-avatar-string')?.textContent).toBe('Resp');
  });

  it('falls back to children when image fails and supports onError', () => {
    const onError = vi.fn(() => true);
    const { container } = render(() => (
      <Avatar src="/bad.png" onError={onError}>
        Fallback
      </Avatar>
    ));
    const img = container.querySelector('img')!;
    fireEvent.error(img);
    flush();
    expect(onError).toHaveBeenCalled();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.ant-avatar-string')?.textContent).toBe('Fallback');
  });

  it('groups avatars with max count and shared size/shape', () => {
    const { container } = render(() => (
      <Avatar.Group max={{ count: 2 }} size="large" shape="square">
        <Avatar>A</Avatar>
        <Avatar>B</Avatar>
        <Avatar>C</Avatar>
        <Avatar>D</Avatar>
      </Avatar.Group>
    ));
    expect(container.querySelector('.ant-avatar-group')).toBeTruthy();
    const avatars = container.querySelectorAll('.ant-avatar');
    expect(avatars.length).toBe(3);
    expect(avatars[0].className).toContain('ant-avatar-lg');
    expect(avatars[0].className).toContain('ant-avatar-square');
    expect(avatars[2].textContent).toContain('+2');
  });
});

describe('Card', () => {
  it('renders head, cover, body, actions and Grid/Meta', () => {
    const onTabChange = vi.fn();
    const { container, getByText } = render(() => (
      <Card
        title="Title"
        extra={<a href="#x">More</a>}
        hoverable
        cover={<img src="https://example.com/cover.png" alt="cover" />}
        actions={[<span>Action 1</span>, <span>Action 2</span>]}
        tabList={[
          { key: 'a', tab: 'Tab A' },
          { key: 'b', tab: 'Tab B' },
        ]}
        defaultActiveTabKey="a"
        onTabChange={onTabChange}
      >
        <Card.Meta avatar={<span class="meta-avatar">A</span>} title="Meta" description="Desc" />
        <Card.Grid class="my-grid">Grid 1</Card.Grid>
        <Card.Grid hoverable={false}>Grid 2</Card.Grid>
      </Card>
    ));
    const card = container.querySelector('.ant-card') as HTMLElement;
    expect(card.className).toContain('ant-card-hoverable');
    expect(card.className).toContain('ant-card-contain-grid');
    expect(card.className).toContain('ant-card-contain-tabs');
    expect(container.querySelector('.ant-card-head-title')?.textContent).toBe('Title');
    expect(container.querySelector('.ant-card-extra')?.textContent).toContain('More');
    expect(container.querySelector('.ant-card-cover img')).toBeTruthy();
    expect(container.querySelectorAll('.ant-card-grid').length).toBe(2);
    expect(container.querySelector('.ant-card-grid.my-grid')).toBeTruthy();
    expect(container.querySelector('.ant-card-actions li')?.textContent).toContain('Action 1');
    expect(container.querySelector('.ant-card-meta-title')?.textContent).toBe('Meta');
    expect(getByText('Tab B')).toBeTruthy();
    fireEvent.click(getByText('Tab B'));
    flush();
    expect(onTabChange).toHaveBeenCalledWith('b');
  });

  it('supports loading, borderless, small, type and variant', () => {
    const { container } = render(() => (
      <div>
        <Card loading size="small" bordered={false} type="inner">
          Hidden
        </Card>
        <Card variant="borderless" />
      </div>
    ));
    const cards = container.querySelectorAll('.ant-card');
    expect(cards[0].className).toContain('ant-card-loading');
    expect(cards[0].className).toContain('ant-card-small');
    expect(cards[0].className).toContain('ant-card-type-inner');
    expect(cards[0].className).not.toContain('ant-card-bordered');
    expect(container.querySelector('.ant-card-loading-block')).toBeTruthy();
    expect(cards[1].className).not.toContain('ant-card-bordered');
    expect(container.querySelector('.ant-card-body')).toBeTruthy();
  });
});

describe('Descriptions', () => {
  it('renders items in rows with spans, bordered and vertical layouts', () => {
    const { container } = render(() => (
      <Descriptions
        title="User Info"
        extra={<button type="button">Edit</button>}
        column={3}
        items={[
          { key: '1', label: 'Name', children: 'Ant' },
          { key: '2', label: 'Age', children: 18, span: 2 },
          { key: '3', label: 'Address', children: 'Earth', span: 'filled' },
        ]}
      />
    ));
    expect(container.querySelector('.ant-descriptions-title')?.textContent).toBe('User Info');
    expect(container.querySelector('.ant-descriptions-extra button')).toBeTruthy();
    const rows = container.querySelectorAll('.ant-descriptions-row');
    expect(rows.length).toBe(2);
    expect(rows[1].textContent).toContain('Address');
    const rowCells = rows[0].querySelectorAll('td.ant-descriptions-item');
    expect(rowCells[0].getAttribute('colspan')).toBe('1');
    expect(rowCells[1].getAttribute('colspan')).toBe('2');
    expect(rows[1].querySelector('td.ant-descriptions-item')?.getAttribute('colspan')).toBe('3');

    const bordered = render(() => (
      <Descriptions bordered column={2} layout="vertical">
        <Descriptions.Item label="L1">V1</Descriptions.Item>
        <Description label="L2">V2</Description>
      </Descriptions>
    ));
    const root = bordered.container.querySelector('.ant-descriptions')!;
    expect(root.className).toContain('ant-descriptions-bordered');
    const ths = bordered.container.querySelectorAll('th.ant-descriptions-item-label');
    expect(ths.length).toBe(2);
    expect(bordered.container.querySelectorAll('td.ant-descriptions-item-content').length).toBe(2);
  });

  it('joins children cells into single td and supports colon=false', () => {
    const { container } = render(() => (
      <Descriptions colon={false}>
        <Descriptions.Item label="A">1</Descriptions.Item>
        <Descriptions.Item label="B">2</Descriptions.Item>
      </Descriptions>
    ));
    expect(container.querySelectorAll('.ant-descriptions-item-label.ant-descriptions-item-no-colon').length).toBe(2);
  });
});

describe('Collapse', () => {
  it('supports toggle, accordion, controlled activeKey and items/Panel', () => {
    const onChange = vi.fn();
    const { container, getByText } = render(() => (
      <Collapse defaultActiveKey={['1']} onChange={onChange}>
        <Collapse.Panel key="1" header="Panel 1" extra="extra">
          Content 1
        </Collapse.Panel>
        <Collapse.Panel key="2" header="Panel 2">
          Content 2
        </Collapse.Panel>
      </Collapse>
    ));
    expect(container.querySelector('.ant-collapse-item-active')?.textContent).toContain('Panel 1');
    expect(container.querySelector('.ant-collapse-extra')?.textContent).toBe('extra');
    fireEvent.click(getByText('Panel 2'));
    flush();
    expect(onChange).toHaveBeenCalledWith(['1', '2']);
    const items = container.querySelectorAll('.ant-collapse-item');
    expect(items[1].className).toContain('ant-collapse-item-active');

    const acc = render(() => (
      <Collapse accordion defaultActiveKey="a" bordered={false} ghost size="small" expandIconPlacement="end">
        <Collapse.Panel key="a" header="A">
          Content A
        </Collapse.Panel>
        <Collapse.Panel key="b" header="B" collapsible="disabled">
          Content B
        </Collapse.Panel>
      </Collapse>
    ));
    const root = acc.container.querySelector('.ant-collapse')!;
    expect(root.className).toContain('ant-collapse-borderless');
    expect(root.className).toContain('ant-collapse-ghost');
    expect(root.className).toContain('ant-collapse-small');
    expect(root.className).toContain('ant-collapse-icon-placement-end');
    fireEvent.click(acc.container.querySelectorAll('.ant-collapse-header')[1]);
    flush();
    expect(acc.container.querySelectorAll('.ant-collapse-item-active').length).toBe(1);

    const itemsView = render(() => (
      <Collapse
        items={[
          { key: 'x', label: 'X', children: 'Body X' },
          { key: 'y', label: 'Y', children: 'Body Y', forceRender: true },
        ]}
      />
    ));
    expect(itemsView.container.querySelectorAll('.ant-collapse-body').length).toBe(1);
  });

  it('supports expandIcon and destroyOnHidden', () => {
    const { container } = render(() => (
      <Collapse
        destroyOnHidden
        expandIcon={(p) => <span class="custom-arrow">{p.isActive ? '-' : '+'}</span>}
      >
        <Collapse.Panel key="1" header="One">
          Text
        </Collapse.Panel>
      </Collapse>
    ));
    const header = container.querySelector('.ant-collapse-header') as HTMLElement;
    expect(container.querySelector('.custom-arrow')?.textContent).toBe('+');
    fireEvent.click(header);
    flush();
    expect(container.querySelector('.ant-collapse-body')?.textContent).toBe('Text');
    expect(container.querySelector('.custom-arrow')?.textContent).toBe('-');
    fireEvent.click(container.querySelector('.ant-collapse-header')!);
    flush();
    expect(container.querySelector('.ant-collapse-body')).toBeNull();
  });
});

describe('Image / PreviewGroup', () => {
  it('renders image, cover, click preview, controls and close', () => {
    const onVisibleChange = vi.fn();
    const { container } = render(() => (
      <Image
        src="https://example.com/a.png"
        alt="A"
        width={200}
        preview={{ onVisibleChange }}
      />
    ));
    const root = container.querySelector('.ant-image') as HTMLElement;
    expect(root.style.width).toBe('200px');
    expect(container.querySelector('img.ant-image-img')?.getAttribute('alt')).toBe('A');
    expect(container.querySelector('.ant-image-cover')).toBeTruthy();
    fireEvent.click(root);
    flush();
    const preview = container.querySelector('.ant-image-preview') as HTMLElement;
    expect(preview).toBeTruthy();
    expect(preview.querySelector('.ant-image-preview-img')).toBeTruthy();
    expect(onVisibleChange).toHaveBeenCalledWith(true, false);
    const zoomIn = container.querySelector('[aria-label="Zoom in"]') as HTMLElement;
    fireEvent.click(zoomIn);
    flush();
    expect((container.querySelector('.ant-image-preview-img') as HTMLElement).style.transform).toContain('scale(1.5');
    fireEvent.click(container.querySelector('[aria-label="Rotate right"]')!);
    flush();
    expect((container.querySelector('.ant-image-preview-img') as HTMLElement).style.transform).toContain('rotate(90deg)');
    fireEvent.click(container.querySelector('.ant-image-preview-close')!);
    flush();
    expect(container.querySelector('.ant-image-preview')).toBeNull();
  });

  it('supports fallback, placeholder and controlled preview', () => {
    const onOpenChange = vi.fn();
    const { container } = render(() => (
      <Image
        src="/broken.png"
        fallback="https://example.com/fallback.png"
        preview={{ open: true, onOpenChange }}
      />
    ));
    const img = container.querySelector('img.ant-image-img') as HTMLImageElement;
    fireEvent.error(img);
    flush();
    expect((container.querySelector('img.ant-image-img') as HTMLImageElement).getAttribute('src')).toBe(
      'https://example.com/fallback.png',
    );
    expect(container.querySelector('.ant-image-preview')).toBeTruthy();
    fireEvent.click(container.querySelector('.ant-image-preview-close')!);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('PreviewGroup switches between images via items or children', () => {
    const onChange = vi.fn();
    const { container } = render(() => (
      <PreviewGroup
        preview={{ onChange }}
        items={[
          { data: { src: 'https://example.com/1.png', alt: 'one' } },
          { data: { src: 'https://example.com/2.png', alt: 'two' } },
        ]}
      />
    ));
    expect(container.querySelectorAll('.ant-image').length).toBe(0);
    const group = render(() => (
      <Image.PreviewGroup preview={{ onChange }}>
        <Image src="https://example.com/a.png" alt="a" />
        <Image src="https://example.com/b.png" alt="b" />
      </Image.PreviewGroup>
    ));
    const imgs = group.container.querySelectorAll('.ant-image');
    expect(imgs.length).toBe(2);
    fireEvent.click(imgs[1]);
    flush();
    const preview = group.container.querySelector('.ant-image-preview') as HTMLElement;
    expect(preview).toBeTruthy();
    expect((preview.querySelector('.ant-image-preview-img') as HTMLImageElement).getAttribute('src')).toBe(
      'https://example.com/b.png',
    );
    fireEvent.click(preview.querySelector('.ant-image-preview-switch-next')!);
    flush();
    expect((preview.querySelector('.ant-image-preview-img') as HTMLImageElement).getAttribute('src')).toBe(
      'https://example.com/a.png',
    );
    expect(onChange).toHaveBeenCalled();
  });
});

describe('Carousel', () => {
  it('renders slides, dots, arrows and navigation', () => {
    const onChangeBefore = vi.fn();
    const afterChange = vi.fn();
    const { container } = render(() => (
      <Carousel arrows beforeChange={onChangeBefore} afterChange={afterChange} speed={0}>
        <div>Slide 1</div>
        <div>Slide 2</div>
        <div>Slide 3</div>
      </Carousel>
    ));
    expect(container.querySelector('.ant-carousel')).toBeTruthy();
    expect(container.querySelectorAll('.slick-slide').length).toBe(3);
    expect(container.querySelectorAll('.slick-dots li').length).toBe(3);
    expect(container.querySelector('.slick-dots li.slick-active')).toBeTruthy();
    expect(container.querySelector('.slick-prev')).toBeTruthy();
    expect(container.querySelector('.slick-next')).toBeTruthy();
    fireEvent.click(container.querySelector('.slick-next')!);
    flush();
    expect(container.querySelectorAll('.slick-dots li')[1].className).toContain('slick-active');
    expect(onChangeBefore).toHaveBeenCalledWith(0, 1);
    expect(afterChange).toHaveBeenCalledWith(1);
    fireEvent.click(container.querySelectorAll('.slick-dots button')[2]);
    flush();
    expect(container.querySelectorAll('.slick-dots li')[2].className).toContain('slick-active');
    fireEvent.click(container.querySelector('.slick-prev')!);
    flush();
    expect(container.querySelectorAll('.slick-dots li')[1].className).toContain('slick-active');
  });

  it('supports autoplay, vertical/fade, custom arrows and ref API', () => {
    vi.useFakeTimers();
    let api: any;
    const { container } = render(() => (
      <Carousel
        autoplay
        autoplaySpeed={1000}
        vertical
        dotPlacement="start"
        effect="fade"
        arrows
        prevArrow={<button class="my-prev">prev</button>}
        nextArrow={<button class="my-next">next</button>}
        ref={(a) => (api = a)}
      >
        <div>One</div>
        <div>Two</div>
      </Carousel>
    ));
    const root = container.querySelector('.ant-carousel')!;
    expect(root.className).toContain('ant-carousel-vertical');
    expect(container.querySelector('.slick-dots-start')).toBeTruthy();
    expect(container.querySelector('.my-prev')).toBeTruthy();
    vi.advanceTimersByTime(1000);
    flush();
    expect(container.querySelectorAll('.slick-dots li')[1].className).toContain('slick-active');
    api.goTo(0);
    flush();
    expect(container.querySelectorAll('.slick-dots li')[0].className).toContain('slick-active');
    vi.useRealTimers();
  });
});
