import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { ssh, quote, sshOptions, cloudHost, cloudTarget } from './lib/cloud-ssh.mjs';

const root = process.cwd();
const id = 'workplace-connections-20261127';
const release = resolve(root, 'output/release', id);
const app = resolve(release, 'frontend/fluentxverse-dashboard');
const stage = '/opt/fluentxverse/releases/' + id;
const image = 'fluentxverse-cloud/api:' + id;
const baseTag = 'fluentxverse-cloud/api:' + id + '-base';
const hash = value => createHash('sha256').update(value).digest('hex');
const run = (command, args, options = {}) => execFileSync(command, args, { encoding: 'utf8', maxBuffer: 8e6, ...options });
const rootSSH = (command, options = {}) => run('ssh', [...sshOptions, 'root@' + cloudHost, command], options);
const save = (name, value) => writeFileSync(resolve(release, name), JSON.stringify(value, null, 2), { mode: 0o600 });
const wrangler = args => run('bunx', ['--bun', 'wrangler@4.152.0', ...args, '--config', 'wrangler.jsonc'], { cwd: app, env: { ...process.env, CI: '1' } });
const dashboardVersion = () => {
  const deployments = JSON.parse(wrangler(['deployments', 'list', '--json'])).sort((a, b) => Date.parse(b.created_on) - Date.parse(a.created_on));
  if (deployments[0].versions.length !== 1 || deployments[0].versions[0].percentage !== 100) throw Error('Unexpected dashboard rollout');
  return deployments[0].versions[0].version_id;
};
const inspect = () => JSON.parse(ssh('docker inspect fluentxverse-server --format ' + quote('{"image":{{json .Image}},"project":{{json (index .Config.Labels "com.docker.compose.project")}},"config":{{json (index .Config.Labels "com.docker.compose.project.config_files")}}}')));
const compose = info => 'docker compose --project-name ' + quote(info.project) + ' ' + info.config.split(',').map(file => '-f ' + quote(file)).join(' ');
const configHash = info => hash(rootSSH('sha256sum ' + info.config.split(',').map(quote).join(' ')));
const assets = html => [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]).sort();
const fetchText = url => run('curl', ['-fsS', '-A', 'Mozilla/5.0', '--max-time', '30', url]);
const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); cpSync(from, to, { recursive: true }); };
const assertBaseline = manifest => {
  if (JSON.stringify(inspect()) !== JSON.stringify(manifest.api) || configHash(manifest.api) !== manifest.configHash) throw Error('API baseline changed');
  if (dashboardVersion() !== manifest.dashboard) throw Error('Dashboard baseline changed');
};

if (process.argv.includes('--prepare')) {
  const api = inspect(), dashboard = dashboardVersion();
  const baselineHtml = readFileSync(resolve(app, 'dist/index.html'), 'utf8');
  const liveHtml = fetchText('https://dashboard.fluentxverse.com/lesson-material-maker');
  if (JSON.stringify(assets(baselineHtml)) !== JSON.stringify(assets(liveHtml))) throw Error('Reproduce the live dashboard build before preparing this release.');
  save('baseline.json', { api, dashboard, configHash: configHash(api) });
  const apiDir = resolve(release, 'api');
  const servicePath = 'src/services/lessonMaterial.service.ts';
  const serviceLive = ssh('docker exec fluentxverse-server cat /app/' + servicePath);
  if (serviceLive !== readFileSync(resolve(root, 'output/release/workplace-perspectives-20261127/api', servicePath), 'utf8')) throw Error('Service baseline differs from the expected source.');
  copy(resolve(root, 'fluentxverse-server', servicePath), resolve(apiDir, servicePath));
  let route = ssh('docker exec fluentxverse-server cat /app/src/routes/lessonMaterial.route.ts');
  const patch = (before, after, count = 1) => {
    if (route.split(before).length !== count + 1) throw Error('Live route anchor changed');
    route = route.split(before).join(after);
  };
  const perspectivesImport = "import { parsePerspectivesData } from '../../../shared/workplacePerspectives';";
  patch(perspectivesImport, perspectivesImport + "\nimport { parseConnectionsData } from '../../../shared/workplaceConnections';");
  const documentField = '          perspectivesData: body.perspectivesData === undefined ? undefined : parsePerspectivesData(body.perspectivesData),';
  patch(documentField, documentField + '\n          connectionsData: body.connectionsData === undefined ? undefined : parseConnectionsData(body.connectionsData),', 2);
  const schema = '        perspectivesData: t.Optional(t.Unknown()),';
  patch(schema, schema + '\n        connectionsData: t.Optional(t.Unknown()),', 2);
  patch('if (body.workplaceData !== undefined || body.perspectivesData !== undefined) set.status = 400;',
    'if (body.workplaceData !== undefined || body.perspectivesData !== undefined || body.connectionsData !== undefined) set.status = 400;');
  const routePath = resolve(apiDir, 'src/routes/lessonMaterial.route.ts');
  mkdirSync(dirname(routePath), { recursive: true });
  writeFileSync(routePath, route);
  copy(resolve(root, 'shared/workplaceConnections.ts'), resolve(apiDir, 'shared/workplaceConnections.ts'));
  copy(resolve(root, 'fluentxverse-server/tests/workplaceConnections.test.ts'), resolve(apiDir, 'tests/workplaceConnections.test.ts'));
  for (const name of ['build.ts', 'course.json', 'high-beginner.json', 'intermediate.json']) {
    copy(resolve(root, 'fluentxverse-server/content/workplace-connections', name), resolve(apiDir, 'content/workplace-connections', name));
  }
  ssh('docker image tag ' + quote(api.image) + ' ' + quote(baseTag));
  writeFileSync(resolve(apiDir, 'Dockerfile'), 'FROM ' + baseTag + '\nCOPY --chown=appuser:appgroup src/ /app/src/\nCOPY --chown=appuser:appgroup shared/ /shared/\nCOPY --chown=appuser:appgroup tests/ /app/tests/\nCOPY --chown=appuser:appgroup content/ /app/content/\n');
  run('tar', ['-czf', resolve(release, 'api.tar.gz'), '-C', apiDir, '.']);
  ssh('mkdir -p ' + quote(stage + '/api'));
  run('scp', [...sshOptions, resolve(release, 'api.tar.gz'), cloudTarget + ':' + stage + '/api.tar.gz']);
  ssh('echo ' + quote(hash(readFileSync(resolve(release, 'api.tar.gz'))) + '  ' + stage + '/api.tar.gz') + ' | sha256sum -c -');
  ssh('tar -xzf ' + quote(stage + '/api.tar.gz') + ' -C ' + quote(stage + '/api'));
  console.log(ssh('docker build --pull=false --network=none -t ' + quote(image) + ' ' + quote(stage + '/api'), { timeout: 120000 }));
  console.log(ssh('docker run --rm --network none --entrypoint bun ' + quote(image) + ' --no-env-file test ./tests/workplaceConnections.test.ts', { timeout: 60000 }));
  console.log(ssh('docker run --rm --network none --entrypoint bun ' + quote(image) + ' --no-env-file build src/index.ts --target=bun --outfile=/tmp/workplace-connections-api.js', { timeout: 60000 }));
  for (const path of ['src/App.tsx', 'src/api/lessonMaterial.api.ts', 'src/pages/LessonMaterialMakerPage.tsx', 'src/pages/WorkplaceConnectionsPage.tsx', 'src/pages/WorkplaceConnectionsPage.css', 'src/pages/WorkplacePerspectivesPage.tsx', 'src/Components/LessonTextField.tsx', 'tests/browser/workplaceConnections.cjs', 'src/assets/workplace-perspectives']) {
    copy(resolve(root, 'fluentxverse-dashboard', path), resolve(app, path));
  }
  copy(resolve(root, 'shared/workplaceConnections.ts'), resolve(app, '../shared/workplaceConnections.ts'));
  console.log(run('bun', ['run', 'build'], { cwd: app, env: { ...process.env, VITE_API_URL: 'https://api.fluentxverse.xyz', VITE_SOCKET_URL: 'https://ws.fluentxverse.xyz' } }));
  const override = JSON.stringify({ services: { api: { image } } });
  ssh('python3 -c ' + quote("import pathlib,sys;pathlib.Path(" + JSON.stringify(stage + '/override.json') + ").write_text(sys.stdin.read())"), { input: override });
  save('manifest.json', { ...JSON.parse(readFileSync(resolve(release, 'baseline.json'), 'utf8')),
    image, candidate: ssh('docker image inspect ' + quote(image) + " --format '{{.Id}}'").trim(),
    htmlHash: hash(readFileSync(resolve(app, 'dist/index.html'))), serviceHash: hash(serviceLive), routeHash: hash(route),
    preparedAt: new Date().toISOString(),
  });
} else if (process.argv.includes('--deploy-api')) {
  const manifest = JSON.parse(readFileSync(resolve(release, 'manifest.json'), 'utf8'));
  assertBaseline(manifest);
  if (ssh('docker image inspect ' + quote(image) + " --format '{{.Id}}'").trim() !== manifest.candidate) throw Error('Candidate image changed');
  const active = "import{db,closePool}from'./src/db/postgres';try{const r=await db`SELECT count(*)::int AS n FROM session_participants WHERE is_active=true AND COALESCE(last_seen_at,joined_at)>NOW()-INTERVAL '30 seconds'`;if(r[0].n)throw Error('Active classroom connections; wait before restarting the API');console.log(JSON.stringify({activeConnections:r[0].n}));}finally{await closePool();}";
  console.log(ssh('docker exec fluentxverse-server bun -e ' + quote(active)));
  try {
    console.log(rootSSH(compose(manifest.api) + ' -f ' + quote(stage + '/override.json') + ' up -d --no-deps --wait --wait-timeout 60 api', { timeout: 90000 }));
    JSON.parse(fetchText('https://api.fluentxverse.com/health'));
    if (hash(ssh('docker exec fluentxverse-server cat /app/src/routes/lessonMaterial.route.ts')) !== manifest.routeHash) throw Error('Live route does not match prepared source');
    save('api-deployment.json', { image, deployedAt: new Date().toISOString() });
  } catch (error) {
    console.log(rootSSH(compose(manifest.api) + ' up -d --no-deps --wait --wait-timeout 60 api', { timeout: 90000 }));
    throw error;
  }
} else if (process.argv.includes('--deploy-dashboard')) {
  const manifest = JSON.parse(readFileSync(resolve(release, 'manifest.json'), 'utf8'));
  if (dashboardVersion() !== manifest.dashboard) throw Error('Dashboard baseline changed');
  if (inspect().image !== manifest.candidate || hash(readFileSync(resolve(app, 'dist/index.html'))) !== manifest.htmlHash) throw Error('Prepared release changed');
  let version;
  try {
    const result = wrangler(['deploy', '--message', 'Add Workplace Connections and 24 lesson drafts']);
    console.log(result);
    version = result.match(/Current Version ID:\s*([a-f0-9-]{36})/)?.[1];
    if (!version) throw Error('Missing dashboard version');
    for (const domain of ['dashboard.fluentxverse.com', 'dashboard.fluentxverse.xyz']) {
      if (JSON.stringify(assets(fetchText('https://' + domain + '/workplace-connections'))) !==
          JSON.stringify(assets(readFileSync(resolve(app, 'dist/index.html'), 'utf8')))) throw Error('Published assets differ on ' + domain);
    }
    save('dashboard-deployment.json', { version, deployedAt: new Date().toISOString() });
  } catch (error) {
    if (version) console.log(wrangler(['rollback', manifest.dashboard, '--yes']));
    throw error;
  }
} else throw Error('Use --prepare, --deploy-api, or --deploy-dashboard');
