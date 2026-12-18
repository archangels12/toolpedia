import RouteTemplate from 'ember-route-template';
import { pageTitle } from 'ember-page-title';
import CanonTool from 'delphitools-v2/components/canon-tool';
import ToolGuide from 'delphitools-v2/components/tool-guide';
import FavoriteToggle from 'delphitools-v2/components/favorite-toggle';
import type { ToolModel } from 'delphitools-v2/routes/tools/tool';
import { toolTitle } from 'delphitools-v2/lib/page-titles';

export default RouteTemplate<{ Args: { model: ToolModel } }>(
	<template>
		{{pageTitle (toolTitle @model.tool)}}

		<h1 class="dt-sr-only dt-tool-title">{{@model.tool.name}}</h1>
		<p class="dt-tool-lede">{{@model.tool.description}}</p>
		<FavoriteToggle @id={{@model.tool.id}} />
		<CanonTool
			@tool={{@model.tool}}
			@component={{@model.component}}
		/>
		<ToolGuide @tool={{@model.tool}} />
	</template>,
);
