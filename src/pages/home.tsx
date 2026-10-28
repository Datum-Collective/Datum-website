import { mountPage } from './mount';
import { HomePage } from './HomePage';
import { legacyHashTarget } from './legacyHash';

// Old one-page links (e.g. /#members) forward to their new pages; replace() keeps Back from looping.
const target = legacyHashTarget(window.location.hash);
if (target) window.location.replace(target);
else mountPage(<HomePage />);
