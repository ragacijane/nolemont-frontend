import Bugsnag from '@bugsnag/js';
import BugsnagPluginReact from '@bugsnag/plugin-react';

Bugsnag.start({
  apiKey: '8d9ddaffc1c6a41b3d892e1e1ab065c4',
  plugins: [new BugsnagPluginReact()],
  enabledReleaseStages: ['production'],
});

export default Bugsnag;
