// The as2ay theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in as2ay.settings.json and the generated as2ay.settings.ts;
// change them with `astryx experimental theme editor set as2ay ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {as2aySettings} from './as2ay.settings';

export const as2ayTheme = defineTheme({
  extends: as2aySettings,
  name: 'as2ay',
});
