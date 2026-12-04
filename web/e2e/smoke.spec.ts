import { expect, test, type Page } from '@playwright/test';

const SESSION_ID = '11111111-2222-4333-8444-555555555555';
const REPLY_TEXT = '两次握手只能确认一个方向的可达性。';

function sseBody(): string {
  const base = { created_at: new Date().toISOString(), metadata: {} };
  const events = [
    {
      ...base,
      id: 'e1',
      type: 'REPLY_START',
      session_id: SESSION_ID,
      reply_id: 'r1',
      name: 'teacher',
    },
    { ...base, id: 'e2', type: 'TEXT_BLOCK_START', reply_id: 'r1', block_id: 'b1' },
    {
      ...base,
      id: 'e3',
      type: 'TEXT_BLOCK_DELTA',
      reply_id: 'r1',
      block_id: 'b1',
      delta: '两次握手',
    },
    {
      ...base,
      id: 'e4',
      type: 'TEXT_BLOCK_DELTA',
      reply_id: 'r1',
      block_id: 'b1',
      delta: '只能确认一个方向的可达性。',
    },
    { ...base, id: 'e5', type: 'TEXT_BLOCK_END', reply_id: 'r1', block_id: 'b1' },
    {
      ...base,
      id: 'e6',
      type: 'REPLY_END',
      session_id: SESSION_ID,
      reply_id: 'r1',
      finished_reason: 'completed',
    },
  ];
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join('');
}

const userMessage = {
  id: 'u1',
  name: 'student',
  role: 'user',
  content: [
    { type: 'text', text: '为什么不能两次握手', id: 'ub1', created_at: '2026-11-06T10:00:00.000Z' },
  ],
  metadata: {},
  created_at: '2026-11-06T10:00:00.000Z',
  finished_at: '2026-11-06T10:00:00.000Z',
};

const assistantMessage = {
  id: 'r1',
  name: 'teacher',
  role: 'assistant',
  content: [
    {
      type: 'text',
      text: REPLY_TEXT,
      id: 'b1',
      created_at: '2026-11-06T10:00:01.000Z',
      finished_at: null,
    },
  ],
  metadata: {},
  created_at: '2026-11-06T10:00:01.000Z',
  finished_at: null,
};

const MATERIAL_COLLECTION = {
  id: 'mat-book',
  slug: 'computer-networks-8e',
  title: '计算机网络',
  kind: 'textbook',
  description: '教材原文',
  sort_order: 0,
};

const MATERIAL_CHAPTER = {
  id: 'chapter-1',
  parent_id: null,
  kind: 'folder',
  name: '01-概述',
  title: '第1章 概述',
  path: '/computer-networks-8e/01-概述',
  sort_order: 0,
  children: [
    {
      id: 'doc-1',
      parent_id: 'chapter-1',
      kind: 'document',
      name: '1.1-计算机网络在信息时代中的作用',
      title: '1.1 计算机网络在信息时代中的作用',
      path: '/computer-networks-8e/01-概述/1.1-计算机网络在信息时代中的作用.md',
      sort_order: 0,
      children: [],
    },
  ],
};

const MATERIAL_TREE = {
  items: [{ ...MATERIAL_COLLECTION, children: [MATERIAL_CHAPTER] }],
};

const MATERIAL_NODE = {
  id: 'doc-1',
  collection_id: 'mat-book',
  parent_id: 'chapter-1',
  kind: 'document',
  name: '1.1-计算机网络在信息时代中的作用',
  title: '1.1 计算机网络在信息时代中的作用',
  path: '/computer-networks-8e/01-概述/1.1-计算机网络在信息时代中的作用.md',
  sort_order: 0,
  content: '# 1.1 计算机网络在信息时代中的作用\n\n正文内容。',
  collection: MATERIAL_COLLECTION,
  breadcrumbs: [
    { id: 'mat-book', title: '计算机网络', kind: 'collection' },
    { id: 'chapter-1', title: '第1章 概述', kind: 'folder' },
  ],
  prev: null,
  next: null,
  images: [],
  updated_at: '2026-11-06T10:00:00.000Z',
};

async function mockApi(page: Page) {
  let replied = false;
  let streamCalls = 0;

  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const path = url.pathname;

      const fulfill = (status: number, body: unknown) =>
        route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

      if (path === '/api/auth/login') {
        return fulfill(200, {
          access_token: 'e2e-access',
          refresh_token: 'e2e-refresh',
          token_type: 'bearer',
          expires_in: 1800,
        });
      }
      if (path === '/api/auth/me') {
        return fulfill(200, {
          id: 'user-1',
          username: 'student',
          status: 'active',
          created_at: '2026-09-01T00:00:00.000Z',
        });
      }
      if (path === '/api/sessions' && request.method() === 'GET') {
        return fulfill(200, {
          items: [
            {
              id: SESSION_ID,
              agent_kind: 'teach_agent',
              title: '两次握手',
              knowledge_base_ids: [],
              last_message_at: '2026-11-06T10:00:00.000Z',
              created_at: '2026-11-06T09:00:00.000Z',
            },
          ],
          total: 1,
        });
      }
      if (path === `/api/sessions/${SESSION_ID}`) {
        return fulfill(200, {
          id: SESSION_ID,
          agent_kind: 'teach_agent',
          title: '两次握手',
          knowledge_base_ids: [],
          last_message_at: '2026-11-06T10:00:00.000Z',
          created_at: '2026-11-06T09:00:00.000Z',
        });
      }
      if (path === `/api/sessions/${SESSION_ID}/messages` && request.method() === 'GET') {
        return fulfill(200, {
          messages: replied ? [userMessage, assistantMessage] : [],
          event_cursor: '1-0',
          is_running: false,
          has_more: false,
        });
      }
      if (path === `/api/sessions/${SESSION_ID}/messages` && request.method() === 'POST') {
        replied = true;
        return fulfill(202, { status: 'started', session_id: SESSION_ID });
      }
      if (path === `/api/sessions/${SESSION_ID}/status`) {
        return fulfill(200, { session_id: SESSION_ID, status: 'idle' });
      }
      if (path === '/api/materials/tree') {
        return fulfill(200, MATERIAL_TREE);
      }
      if (path === `/api/materials/nodes/${MATERIAL_NODE.id}`) {
        return fulfill(200, MATERIAL_NODE);
      }
      if (path === `/api/sessions/${SESSION_ID}/stream`) {
        streamCalls += 1;
        if (streamCalls === 1) {
          return route.fulfill({
            status: 200,
            headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
            body: sseBody(),
          });
        }
        return new Promise(() => undefined);
      }

      return fulfill(404, { detail: 'not found' });
    },
  );
}

test('登录后发送消息并收到流式回答，刷新后仍然可见', async ({ page }) => {
  await mockApi(page);
  await page.goto('/login');

  await page.getByPlaceholder('学号或用户名').fill('student');
  await page.getByPlaceholder('输入密码…').fill('password123');
  await page.getByRole('button', { name: /登\s*录/ }).click();

  await expect(page).toHaveURL(/\/chat/);
  await page.getByText('两次握手', { exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/chat/${SESSION_ID}`));
  await expect(page.getByText('未启用')).toBeVisible();

  await page.getByRole('textbox', { name: '输入问题' }).fill('为什么不能两次握手');
  await page.getByRole('textbox', { name: '输入问题' }).press('Enter');

  await expect(page.getByText(REPLY_TEXT)).toBeVisible();

  await page.reload();
  await expect(page.getByRole('textbox', { name: '输入问题' })).toBeVisible();
  await expect(page.getByText(REPLY_TEXT)).toBeVisible();
});

test('课程学习模式展示苏格拉底四步与示例问题', async ({ page }) => {
  await mockApi(page);
  await page.goto('/login');

  await page.getByPlaceholder('学号或用户名').fill('student');
  await page.getByPlaceholder('输入密码…').fill('password123');
  await page.getByRole('button', { name: /登\s*录/ }).click();

  await expect(page.getByRole('heading', { name: '先别急着要答案' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '输入问题' })).toBeVisible();
  await expect(page.getByText('第1章 概述', { exact: true })).toHaveCount(0);
  await expect(page.getByText('用一句话解释 TCP 三次握手')).toHaveCount(0);
  await expect(page.getByText('提出问题')).toBeVisible();
  await expect(page.getByText('教材精读').first()).toBeVisible();
  await expect(page.getByText('随堂检测')).toBeVisible();
  const learnLink = page.getByRole('link', { name: /教材精读/ });
  await expect(learnLink).toHaveAttribute('href', '/learn');
  await expect(learnLink).toHaveAttribute('target', '_blank');

  await page.getByText('升学备考', { exact: true }).click();
  await expect(page.getByRole('heading', { name: '上传一道题，先说说你的思路' })).toBeVisible();
});

test('通过链接参数预选模式和预填充提示词', async ({ page }) => {
  await mockApi(page);
  await page.goto('/login');

  await page.getByPlaceholder('学号或用户名').fill('student');
  await page.getByPlaceholder('输入密码…').fill('password123');
  await page.getByRole('button', { name: /登\s*录/ }).click();

  await page.goto('/chat?mode=exam&prompt=请讲解 TCP 拥塞控制');
  await expect(page.getByRole('heading', { name: '上传一道题，先说说你的思路' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '输入问题' })).toHaveValue('请讲解 TCP 拥塞控制');

  await page.goto('/chat?mode=course&prompt=课程问题');
  await expect(page.getByRole('heading', { name: '先别急着要答案' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: '输入问题' })).toHaveValue('课程问题');
});

test('阅读页展示正文，点击追问预填当前小节', async ({ page }) => {
  await mockApi(page);
  await page.goto('/login');

  await page.getByPlaceholder('学号或用户名').fill('student');
  await page.getByPlaceholder('输入密码…').fill('password123');
  await page.getByRole('button', { name: /登\s*录/ }).click();

  await page.goto('/learn/doc-1');
  await expect(
    page.getByRole('heading', { name: '1.1 计算机网络在信息时代中的作用' }).first(),
  ).toBeVisible();
  await expect(page.getByText('正文内容。')).toBeVisible();

  await page.getByRole('button', { name: '就这一节追问' }).click();
  await expect(page).toHaveURL(/\/chat\?mode=course&prompt=/);
  await expect(page.getByRole('textbox', { name: '输入问题' })).toHaveValue(
    /资料路径：\/computer-networks-8e\/01-概述\/1\.1-计算机网络在信息时代中的作用\.md/,
  );
});

test('未登录访问业务路由会跳转到登录页并带上 next', async ({ page }) => {
  await mockApi(page);
  await page.goto('/stats');
  await expect(page).toHaveURL(/\/login\?next=%2Fstats/);
});
