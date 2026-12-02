// 배포 뒤 내용이 바뀐 페이지 주소를 IndexNow로 알린다 (네이버·빙 등 참여 검색엔진이 함께 받는다).
// 키 파일: public/<키>.txt (공개용 확인 파일이라 비밀이 아니다)
// 바뀐 페이지 판단: 지난번 보낸 HTML 지문(.indexnow-state.json)과 비교한다.
// 빌드마다 바뀌는 /assets/ 파일 이름은 빼고 비교해, 실제 글이 바뀐 페이지만 보낸다.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const HOST = 'toolpedia.app';
const ORIGIN = `https://${HOST}`;
const stateFile = join(root, '.indexnow-state.json');

const key = readdirSync(join(root, 'public'))
	.find((f) => /^[0-9a-f]{32}\.txt$/.test(f))
	?.slice(0, 32);
if (!key) throw new Error('public/ 에 IndexNow 키 파일이 없습니다');

const urls = [
	...readFileSync(join(dist, 'sitemap.xml'), 'utf8').matchAll(
		/<loc>([^<]+)<\/loc>/g,
	),
].map((m) => m[1]);

const fingerprint = (url) => {
	const path = url.slice(ORIGIN.length).replace(/\/$/, '');
	const html = readFileSync(join(dist, path, 'index.html'), 'utf8');
	return createHash('sha1')
		.update(html.replace(/\/assets\/[^"')\s]+/g, ''))
		.digest('hex');
};

const before = existsSync(stateFile)
	? JSON.parse(readFileSync(stateFile, 'utf8'))
	: {};
const now = Object.fromEntries(urls.map((u) => [u, fingerprint(u)]));
const changed = urls.filter((u) => before[u] !== now[u]);

if (!changed.length) {
	console.log('IndexNow: 바뀐 페이지 없음');
	process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
	method: 'POST',
	headers: { 'Content-Type': 'application/json; charset=utf-8' },
	body: JSON.stringify({
		host: HOST,
		key,
		keyLocation: `${ORIGIN}/${key}.txt`,
		urlList: changed,
	}),
});
// 200 = 접수, 202 = 접수(키 확인 대기)
if (res.status !== 200 && res.status !== 202) {
	console.error(`IndexNow 실패: HTTP ${res.status} ${await res.text()}`);
	process.exit(1);
}
writeFileSync(stateFile, JSON.stringify(now, null, 1));
console.log(`IndexNow: ${changed.length}개 주소 알림 (HTTP ${res.status})`);
