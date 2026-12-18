import Component from '@glimmer/component';
import { on } from '@ember/modifier';
import { service } from '@ember/service';
import { IconSvg } from 'delphitools-v2/components/icon';
import type FavoritesService from 'delphitools-v2/services/favorites';

// 휴대폰 도구 제목 아래 즐겨찾기 버튼 (넓은 화면은 상단 바의 버튼을 쓴다)
export default class FavoriteToggle extends Component<{
	Args: { id: string };
}> {
	@service declare favorites: FavoritesService;

	get on() {
		return this.favorites.has(this.args.id);
	}

	toggle = () => this.favorites.toggle(this.args.id);

	<template>
		<button
			type="button"
			class="dt-tool-fav {{if this.on 'is-on'}}"
			aria-pressed={{if this.on "true" "false"}}
			{{on "click" this.toggle}}
		>
			<IconSvg @name="star" />
			{{if this.on "즐겨찾기됨" "즐겨찾기에 추가"}}
		</button>
	</template>
}
