import Component from '@glimmer/component';
import { service } from '@ember/service';
import type RouterService from '@ember/routing/router-service';
import type FlowService from 'delphitools-v2/services/flow';
import type SidebarService from 'delphitools-v2/services/sidebar';
import type ThemeService from 'delphitools-v2/services/theme';
import type FavoritesService from 'delphitools-v2/services/favorites';
import { pageTitle } from 'ember-page-title';
import { t } from 'delphitools-v2/lib/i18n';
import CanonButton from 'delphicanon/components/canon-button';
import CanonToast from 'delphicanon/components/canon-toast';
import AppSidebar from 'delphitools-v2/components/app-sidebar';
import AppTab from 'delphitools-v2/components/app-tab';
import BandTape, { TapeShuffle } from 'delphitools-v2/components/band-tape';
import ColourNotationSelector from 'delphitools-v2/components/colour-notation-selector';
import FlowState from 'delphitools-v2/components/flow-state';
import { IconSvg } from 'delphitools-v2/components/icon';
import {
	CANON_KIT_ID,
	getToolById,
	getCategoryByToolId,
} from 'delphitools-v2/lib/tools';
import { categoryPages } from 'delphitools-v2/lib/category-pages';

const PAGES: Record<string, { title: string; icon: string }> = {
	index: { title: 'Home', icon: 'home' },
	workflows: { title: 'Workflows', icon: 'workflow' },
	experiments: { title: 'Experiments', icon: 'flask-conical' },
	about: { title: '툴피디아 소개', icon: 'info' },
	contact: { title: '문의하기', icon: 'message-square' },
	privacy: { title: '개인정보 처리방침', icon: 'shield-check' },
	guides: { title: '가이드', icon: 'book-open' },
	guide: { title: '가이드', icon: 'book-open' },
	'not-found': { title: '페이지를 찾을 수 없어요', icon: 'search' },
};

export default class ApplicationTemplate extends Component {
	@service declare router: RouterService;
	@service declare flow: FlowService;
	@service declare sidebar: SidebarService;
	@service declare theme: ThemeService;
	@service declare favorites: FavoritesService;

	get isBare() {
		// 이미지·PDF 편집기(editor, errata)는 다른 도구처럼 사이드바 옆에 보인다. 전체 화면은 상단 버튼으로
		return ['workflow'].includes(
			this.router.currentRouteName ?? '',
		);
	}

	get toolId(): string | undefined {
		if (this.router.currentRouteName !== 'tools.tool')
			return undefined;
		return this.router.currentRoute?.params?.['tool_id'] as
			string | undefined;
	}

	get page(): { title: string; icon: string; description?: string } {
		const route = this.router.currentRouteName ?? '';
		const tool = this.toolId
			? getToolById(this.toolId)
			: route === 'editor'
				? getToolById('substrata')
				: route === 'errata'
					? getToolById('errata')
					: route.startsWith('canon.')
						? getToolById(CANON_KIT_ID)
						: undefined;
		if (tool)
			return {
				title: tool.name,
				icon: tool.icon,
				description: tool.description,
			};
		if (route === 'category') {
			const id = this.router.currentRoute?.params?.[
				'category_id'
			] as string | undefined;
			const page = id ? categoryPages[id] : undefined;
			if (page)
				return {
					title: page.heading,
					icon: 'layout-grid',
				};
		}
		return (
			PAGES[route] ?? {
				title: t('Toolpedia'),
				icon: 'layout-grid',
			}
		);
	}

	get isFavorite() {
		return !!this.toolId && this.favorites.has(this.toolId);
	}

	toggleFavorite = () => {
		if (this.toolId) this.favorites.toggle(this.toolId);
	};

	get isEditor() {
		return ['editor', 'errata'].includes(
			this.router.currentRouteName ?? '',
		);
	}

	// 브라우저 전체 화면 기능으로 편집기만 화면 가득 띄운다 (Esc로 돌아옴)
	editorFullscreen = () => {
		void document
			.querySelector('.sub-editor-viewport')
			?.requestFullscreen?.();
	};

	get showsNotation() {
		const id = this.toolId;
		return (
			!!id &&
			getCategoryByToolId(id)?.name === 'Colour' &&
			id !== 'colour-converter'
		);
	}

	<template>
		{{pageTitle (t "Toolpedia")}}

		{{#if this.isBare}}
			{{outlet}}
		{{else}}
			<a href="#main-content" class="dt-skip">Skip to main
				content</a>

			<div
				class="dt-frame
					{{if this.sidebar.open 'is-open'}}"
			>
				<div
					id="dt-drawer"
					class="dt-drawer"
					inert={{if
						this.sidebar.open
						false
						true
					}}
				>
					<AppSidebar />
				</div>
				<div class="dt-sheet">
					<BandTape />
					<AppTab
						@title={{this.page.title}}
						@icon={{this.page.icon}}
					/>
					<header class="dt-bar">
						<TapeShuffle />
						<span class="dt-bar-heading">
							<span
								class="dt-bar-title"
							>{{this.page.title}}</span>
							{{#if
								this.page.description
							}}
								<span
									class="dt-bar-detail"
								>{{this.page.description}}</span>
							{{/if}}
						</span>
						{{#if this.showsNotation}}
							<ColourNotationSelector
							/>
						{{/if}}
						{{#if this.isEditor}}
							<CanonButton
								class="dt-bar-pref"
								@kind="cell"
								@label={{t
									"Full screen"
								}}
								@icon={{component
									IconSvg
									name="maximize"
								}}
								@onClick={{this.editorFullscreen}}
							/>
						{{/if}}
						{{#if this.toolId}}
							<CanonButton
								class="dt-bar-pref dt-bar-fav
									{{if
										this.isFavorite
										'is-on'
									}}"
								@kind="cell"
								@text={{if
									this.isFavorite
									"즐겨찾기됨"
									"즐겨찾기"
								}}
								@icon={{component
									IconSvg
									name="star"
								}}
								aria-pressed={{if
									this.isFavorite
									"true"
									"false"
								}}
								@onClick={{this.toggleFavorite}}
							/>
						{{/if}}
						<CanonButton
							class="dt-bar-pref"
							@kind="cell"
							@label="Toggle font"
							@icon={{component
								IconSvg
								name="type"
							}}
							@onClick={{this.theme.toggleFont}}
						/>
						<CanonButton
							class="dt-bar-pref"
							@kind="cell"
							@label="Toggle theme"
							@icon={{component
								IconSvg
								name=(if
									this.theme.dark
									"sun"
									"moon"
								)
							}}
							@onClick={{this.theme.toggle}}
						/>
					</header>
					<FlowState />
					<main
						id="main-content"
						tabindex="-1"
						class="dt-main
							{{if
								this.flow.finale
								'is-behind'
							}}"
						inert={{if
							this.flow.finale
							true
						}}
						{{this.flow.main}}
					>
						{{outlet}}
					</main>
					<CanonToast />
				</div>
			</div>
		{{/if}}
	</template>
}
