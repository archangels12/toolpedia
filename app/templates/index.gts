import { pageTitle } from 'ember-page-title';
import Omnibox from 'delphitools-v2/components/omnibox';
import { HOME_TITLE } from 'delphitools-v2/lib/page-titles';

<template>
	{{pageTitle HOME_TITLE replace=true}}
	<div class="dt-home">
		<Omnibox />
	</div>
</template>
