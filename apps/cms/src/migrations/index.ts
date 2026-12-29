import * as migration_20261224_154205_initial from './20261224_154205_initial';
import * as migration_20261224_235959_search_and_rls from './20261224_235959_search_and_rls';
import * as migration_20261229_192514_website_feedback from './20261229_192514_website_feedback';
import * as migration_20261229_200000_website_feedback_content from './20261229_200000_website_feedback_content';

export const migrations = [
  {
    up: migration_20261224_154205_initial.up,
    down: migration_20261224_154205_initial.down,
    name: '20261224_154205_initial',
  },
  {
    up: migration_20261224_235959_search_and_rls.up,
    down: migration_20261224_235959_search_and_rls.down,
    name: '20261224_235959_search_and_rls',
  },
  {
    up: migration_20261229_192514_website_feedback.up,
    down: migration_20261229_192514_website_feedback.down,
    name: '20261229_192514_website_feedback'
  },
  {
    up: migration_20261229_200000_website_feedback_content.up,
    down: migration_20261229_200000_website_feedback_content.down,
    name: '20261229_200000_website_feedback_content',
  },
];
