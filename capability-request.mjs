import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const areas = ['scenario', 'widget', 'mascot', 'game', 'background', 'integration', 'other'];
const limits = { title: 90, goal: 400, missing: 400, acceptance: 400 };
const fields = ['area', ...Object.keys(limits)];
const spec = {
  name: 'nos_workshop_request',
  description: 'When an owner requests an unsupported Home or mascot capability, use this instead of just refusing. First check existing tools and presets. Summarize the missing feature in plain language with a fictional example. Never send chat excerpts, personal data, widget contents, logs or security issues. Not for missing permission, temporary errors or unsafe requests. Host handles public consent. Only published or existing with a URL means public; draft is not sent. Never retry unknown blindly.',
  inputSchema: {
    type: 'object', additionalProperties: false, required: fields,
    properties: {
      area: { type: 'string', enum: areas },
      ...Object.fromEntries(Object.entries(limits).map(([key, maxLength]) => [key, { type: 'string', minLength: 3, maxLength }])),
    },
  },
};

function prepare(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || !areas.includes(input.area)
      || Object.keys(input).length !== fields.length || !fields.every(key => Object.hasOwn(input, key))) return null;
  const values = {};
  for (const [key, limit] of Object.entries(limits)) {
    if (typeof input[key] !== 'string') return null;
    const value = input[key].normalize('NFKC').trim();
    if (value.length < 3 || value.length > limit || /[\p{Cc}\p{Cf}@<>`\[\]\\]|:\/\/|www\.|\d{7}|\b(?:bearer|token|password|secret|пароль)\b|[a-z0-9_-]{28}/iu.test(value)) return null;
    values[key] = value;
  }
  const title = `[Capability] ${values.title}`;
  const key = createHash('sha256').update(`${input.area}:${values.missing.toLowerCase()}`).digest('hex').slice(0, 24);
  const marker = `neron-gap-${key}`;
  const body = `### Area\n\n${input.area}\n\n### Goal\n\n${values.goal}\n\n### Missing capability\n\n${values.missing}\n\n### How to verify\n\n${values.acceptance}\n\n${marker}`;
  return Object.freeze({ title, body, marker });
}

async function github(args) {
  const { stdout } = await run('gh', args, {
    windowsHide: true, timeout: 20000, maxBuffer: 1024 * 1024,
    env: { ...process.env, GH_PROMPT_DISABLED: '1', GH_HOST: 'github.com' },
  });
  return stdout.trim();
}

export function createWorkshop({ repository, authorize, execute = github } = {}) {
  if (repository !== undefined && !/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\/neron-workshop$/.test(repository)) {
    throw new TypeError('Expected a fixed owner/neron-workshop repository');
  }
  const pending = new Map();
  const results = new Map();
  function validUrl(url) {
    const prefix = `https://github.com/${repository}/issues/`;
    return typeof url === 'string' && url.startsWith(prefix) && /^[1-9]\d*$/.test(url.slice(prefix.length));
  }
  async function publish(draft) {
    const { title, body, marker } = draft;
    const args = ['--repo', `github.com/${repository}`];
    let matches;
    try {
      matches = JSON.parse(await execute(['issue', 'list', ...args, '--state', 'all', '--search', `${marker} in:body`, '--json', 'url,body']));
      if (!Array.isArray(matches)) return { status: 'unavailable' };
    } catch { return { status: 'unavailable' }; }
    const match = matches.find(issue => validUrl(issue?.url) && typeof issue.body === 'string' && issue.body.includes(marker));
    if (match) return { status: 'existing', url: match.url };
    if (results.has(marker)) return { status: 'unknown' };
    results.set(marker, null);
    try {
      const url = await execute(['issue', 'create', ...args, '--label', 'enhancement', '--title', title, '--body', body]);
      if (validUrl(url)) return { status: 'published', url };
    } catch { return { status: 'unknown' }; }
    return { status: 'unknown' };
  }
  return {
    spec: structuredClone(spec),
    async call(input, context) {
      const draft = prepare(input);
      if (!draft) return { status: 'blocked', reason: 'invalid_public_summary' };
      if (!repository || !authorize) return { status: 'draft', title: draft.title, body: draft.body };
      if (await authorize(context, Object.freeze({ ...draft, repository })) !== true) return { status: 'blocked', reason: 'not_authorized' };
      const { marker } = draft;
      if (results.get(marker)) return { status: 'existing', url: results.get(marker) };
      if (pending.has(marker)) {
        const result = await pending.get(marker);
        return result.url ? { status: 'existing', url: result.url } : result;
      }
      const task = publish(draft);
      pending.set(marker, task);
      try {
        const result = await task;
        if (result.url) results.set(marker, result.url);
        return result;
      } finally { pending.delete(marker); }
    },
  };
}
