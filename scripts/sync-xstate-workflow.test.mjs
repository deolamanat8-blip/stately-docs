import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmod, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const workflow = await readFile(
  '.github/workflows/sync-xstate-docs.yml',
  'utf8',
);

/** The shell script of the "Find the commit to pin" step. */
const findCommit = workflow
  .match(/id: target\n[\s\S]*?run: \|\n([\s\S]*?)\n\n {6}#/u)[1]
  .replace(/^ {10}/gmu, '');

const lock = JSON.parse(await readFile('docs-sources.lock.json', 'utf8'));

const release = 'a'.repeat(40);

const sources = {
  'xstate-v6': {
    name: 'XState v6',
    repo: 'statelyai/xstate',
    ref: 'next',
    prefix: 'xstate@6.',
    tag: 'xstate@6.0.0-beta.99',
  },
  test: {
    name: 'Stately Test',
    repo: 'statelyai/test',
    ref: 'main',
    prefix: '@statelyai/test@',
    tag: '@statelyai/test@2.0.0-beta.99',
  },
};

/** The workflow's matrix entry for a source. */
function matrixEntry(source) {
  return workflow
    .split('- source: ')
    .find((part) => part.startsWith(`${source}\n`));
}

/** The release tag prefix that the workflow passes to the step. */
function tagPrefix(source) {
  return matrixEntry(source).match(/tag-prefix: '?([^'\n]+)'?\n/u)[1];
}

/** Runs the step with a stubbed `gh`; statuses follow GitHub's compare API. */
async function target({
  releaseToRef,
  pinnedToRelease,
  source = 'xstate-v6',
  selected = source,
}) {
  const { name, repo, ref, tag } = sources[source];
  const dir = await mkdtemp(path.join(os.tmpdir(), 'sync-xstate-'));
  try {
    const gh = path.join(dir, 'gh');
    const output = path.join(dir, 'output');
    await writeFile(output, '');
    await writeFile(
      gh,
      `#!/bin/sh
case "$2" in
  repos/${repo}/*) ;;
  *) exit 1 ;;
esac
case "$2" in
  *releases*) echo '${JSON.stringify([
    { tag_name: 'other@1.0.0', target_commitish: ref, draft: false },
    { tag_name: tag, target_commitish: ref, draft: false },
  ])}' | jq -r "$4" ;;
  */commits/${encodeURIComponent(tag)}) echo ${release} ;;
  *"/compare/${release}...${ref}") echo ${releaseToRef} ;;
  *"/compare/${lock[source].commit}...${release}") echo ${pinnedToRelease} ;;
  *) exit 1 ;;
esac
`,
    );
    await chmod(gh, 0o755);
    execFileSync('bash', ['-e', '-c', findCommit], {
      stdio: 'pipe',
      env: {
        ...process.env,
        PATH: `${dir}:${process.env.PATH}`,
        COMMIT: '',
        GITHUB_OUTPUT: output,
        RELEASE_TAG_PREFIX: tagPrefix(source),
        SOURCE: source,
        NAME: name,
        REPO: repo,
        SELECTED: selected,
      },
    });
    return (await readFile(output, 'utf8')).trim();
  } finally {
    await rm(dir, { recursive: true });
  }
}

test('the workflow matrix matches the configuration tested here', () => {
  for (const [source, { name, repo, prefix }] of Object.entries(sources)) {
    const entry = matrixEntry(source);
    assert.ok(entry.includes(`name: ${name}\n`));
    assert.ok(entry.includes(`repo: ${repo}\n`));
    assert.equal(tagPrefix(source), prefix);
  }
});

for (const source of Object.keys(sources)) {
  test(`${source}: a new release is synced at or behind the tip of the tracked branch`, async () => {
    for (const releaseToRef of ['identical', 'ahead']) {
      assert.equal(
        await target({ source, releaseToRef, pinnedToRelease: 'ahead' }),
        `commit=${release}`,
        releaseToRef,
      );
    }
  });

  test(`${source}: releases off the tracked branch or already pinned are skipped`, async () => {
    for (const releaseToRef of ['behind', 'diverged']) {
      assert.equal(
        await target({ source, releaseToRef, pinnedToRelease: 'ahead' }),
        'skip=true',
        releaseToRef,
      );
    }
    for (const pinnedToRelease of ['identical', 'behind', 'diverged']) {
      assert.equal(
        await target({ source, releaseToRef: 'ahead', pinnedToRelease }),
        'skip=true',
        pinnedToRelease,
      );
    }
  });
}

test('a run by hand skips the sources that were not chosen', async () => {
  assert.equal(
    await target({
      releaseToRef: 'ahead',
      pinnedToRelease: 'ahead',
      selected: 'test',
    }),
    'skip=true',
  );
});
