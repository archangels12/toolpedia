import Service, { service } from '@ember/service';
import type Owner from '@ember/owner';
import type RouterService from '@ember/routing/router-service';
import { tracked } from '@glimmer/tracking';
import { getToolById, type Tool } from 'delphitools-v2/lib/tools';

// 즐겨찾기와 최근 사용 도구. 가입 없이 이 브라우저(localStorage)에만 저장한다
const FAVORITES_KEY = 'tp-favorites';
const RECENT_KEY = 'tp-recent';
const RECENT_KEEP = 10;
const RECENT_SHOWN = 3;

function read(key: string): string[] {
	try {
		const value: unknown = JSON.parse(
			localStorage.getItem(key) ?? '[]',
		);
		return Array.isArray(value)
			? value.filter(
					(id): id is string =>
						typeof id === 'string',
				)
			: [];
	} catch {
		return [];
	}
}

function write(key: string, ids: string[]) {
	try {
		localStorage.setItem(key, JSON.stringify(ids));
	} catch {
		// 사생활 보호 모드: 이번 방문 동안만 기억한다
	}
}

const toTools = (ids: string[]) =>
	ids.map((id) => getToolById(id)).filter((tool): tool is Tool => !!tool);

export default class FavoritesService extends Service {
	@service declare router: RouterService;

	@tracked ids: string[] = [];
	@tracked recentIds: string[] = [];

	constructor(owner: Owner) {
		super(owner);
		if (typeof window === 'undefined') return;
		this.ids = read(FAVORITES_KEY);
		this.recentIds = read(RECENT_KEY);
		// 첫 화면 이동이 이 서비스보다 먼저 끝날 수 있다
		this.#onRouteChange();
		this.router.on('routeDidChange', this.#onRouteChange);
	}

	willDestroy() {
		super.willDestroy();
		this.router.off('routeDidChange', this.#onRouteChange);
	}

	get tools(): Tool[] {
		return toTools(this.ids);
	}

	/** 즐겨찾기에 없는 최근 도구 */
	get recent(): Tool[] {
		return toTools(
			this.recentIds.filter((id) => !this.ids.includes(id)),
		).slice(0, RECENT_SHOWN);
	}

	has = (id: string) => this.ids.includes(id);

	toggle = (id: string) => {
		this.ids = this.has(id)
			? this.ids.filter((x) => x !== id)
			: [...this.ids, id];
		write(FAVORITES_KEY, this.ids);
	};

	#onRouteChange = () => {
		if (this.router.currentRouteName !== 'tools.tool') return;
		const id = this.router.currentRoute?.params?.['tool_id'];
		if (typeof id !== 'string' || !getToolById(id)) return;
		if (this.recentIds[0] === id) return;
		this.recentIds = [
			id,
			...this.recentIds.filter((x) => x !== id),
		].slice(0, RECENT_KEEP);
		write(RECENT_KEY, this.recentIds);
	};
}
